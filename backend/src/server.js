require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { db, auth } = require('./firebase');
const { INITIAL_DOCTORS, INITIAL_STAFF } = require('./seedData');

const app = express();
const PORT = process.env.PORT || 5003;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''));

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin.replace(/\/$/, ''))) return callback(null, true);
      return callback(new Error(`CORS blocked: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json());

const DOCTORS_COL = 'hospital_doctors';
const APPTS_COL = 'hospital_appointments';
const STAFF_COL = 'hospital_staff';
const ROLES_COL = 'hospital_roles';

const SLOT_CONFIG = [
  { label: '10:30 AM – 12:30 PM (Morning OPD)', startHour: 10, startMin: 30, capacity: 6 },
  { label: '12:30 PM – 02:00 PM (Afternoon OPD)', startHour: 12, startMin: 30, capacity: 5 },
  { label: '05:30 PM – 07:30 PM (Evening OPD)', startHour: 17, startMin: 30, capacity: 6 },
  { label: '07:30 PM – 09:00 PM (Late Evening OPD)', startHour: 19, startMin: 30, capacity: 5 },
];

const SUPER_ADMINS = (process.env.ADMIN_EMAILS || 'mranimator1819@gmail.com,sujalpawar999@gmail.com')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

function formatEstimatedTime(startHour, startMin, count) {
  const totalMins = startHour * 60 + startMin + count * 20;
  const h24 = Math.floor(totalMins / 60);
  const mins = String(totalMins % 60).padStart(2, '0');
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins} ${ampm}`;
}

async function ensureSeeded() {
  const docSnap = await db.collection(DOCTORS_COL).limit(1).get();
  if (docSnap.empty) {
    const batch = db.batch();
    INITIAL_DOCTORS.forEach((d) => batch.set(db.collection(DOCTORS_COL).doc(), d));
    await batch.commit();
  }
  const staffSnap = await db.collection(STAFF_COL).limit(1).get();
  if (staffSnap.empty) {
    const batch = db.batch();
    INITIAL_STAFF.forEach((s) => batch.set(db.collection(STAFF_COL).doc(), s));
    await batch.commit();
  }
}

async function resolveUserRole(email) {
  const clean = (email || '').trim().toLowerCase();
  if (!clean) return { role: 'unauthorized' };
  if (SUPER_ADMINS.includes(clean)) return { role: 'admin' };

  const roleSnap = await db.collection(ROLES_COL).where('email', '==', clean).limit(1).get();
  if (!roleSnap.empty) {
    const data = roleSnap.docs[0].data();
    return { role: data.role, doctorId: data.doctorId || '' };
  }

  const docSnap = await db.collection(DOCTORS_COL).where('email', '==', clean).limit(1).get();
  if (!docSnap.empty) {
    return { role: 'doctor', doctorId: docSnap.docs[0].id };
  }

  return { role: 'unauthorized' };
}

async function verifyStaffOrAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Login required' });
  try {
    const decoded = await auth.verifyIdToken(token);
    const access = await resolveUserRole(decoded.email);
    if (access.role === 'unauthorized') {
      return res.status(403).json({ error: 'Access denied: Ask Hospital Admin to assign your role.' });
    }
    req.user = decoded;
    req.access = access;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Sangli Multispecialty Hospital API' });
});

app.get('/api/portal/me', verifyStaffOrAdmin, async (req, res) => {
  res.json({ email: req.user.email, ...req.access });
});

app.get('/api/portal/roles', verifyStaffOrAdmin, async (req, res) => {
  if (req.access.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  const snap = await db.collection(ROLES_COL).get();
  res.json({ roles: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
});

app.post('/api/portal/roles', verifyStaffOrAdmin, async (req, res) => {
  if (req.access.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  const { email, role, doctorId, name } = req.body;
  if (!email || !role) return res.status(400).json({ error: 'Email and role are required' });
  const cleanEmail = email.trim().toLowerCase();

  const existing = await db.collection(ROLES_COL).where('email', '==', cleanEmail).limit(1).get();
  const payload = { email: cleanEmail, role, doctorId: doctorId || '', name: name || '' };
  if (!existing.empty) {
    await existing.docs[0].ref.update(payload);
    return res.json({ id: existing.docs[0].id, ...payload });
  }
  const ref = await db.collection(ROLES_COL).add(payload);
  res.status(201).json({ id: ref.id, ...payload });
});

app.get('/api/doctors', async (req, res) => {
  try {
    await ensureSeeded();
    const snap = await db.collection(DOCTORS_COL).get();
    const doctors = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/doctors', verifyStaffOrAdmin, async (req, res) => {
  if (req.access.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  try {
    const { name, specialty, qualification, experience, regNo, fee, roomNo, timings, email, about } = req.body;
    if (!name || !specialty) return res.status(400).json({ error: 'Doctor name and specialty are required' });

    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const newDoc = {
      slug,
      name: name.trim(),
      specialty: specialty.trim(),
      qualification: qualification || 'MBBS, MD/MS',
      experience: experience || '5+ Years Experience',
      regNo: regNo || 'MMC-REG',
      fee: Number(fee) || 500,
      opdStatus: 'Available in OPD',
      roomNo: roomNo || 'OPD Wing Ground Floor',
      timings: timings || 'Mon–Sat: 10:30 AM – 02:00 PM | 05:30 PM – 08:30 PM',
      email: (email || '').trim().toLowerCase(),
      about: about || `Consultant specialist in ${specialty} at Q9 Multispeciality Hospital.`,
      services: ['OPD Consultation', 'Diagnostic Evaluation', 'Follow-up Care'],
    };

    const ref = await db.collection(DOCTORS_COL).add(newDoc);
    if (newDoc.email) {
      await db.collection(ROLES_COL).add({ email: newDoc.email, role: 'doctor', doctorId: ref.id, name: newDoc.name });
    }
    res.status(201).json({ id: ref.id, ...newDoc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/doctors/:id/status', verifyStaffOrAdmin, async (req, res) => {
  try {
    const { opdStatus, timings } = req.body;
    const ref = db.collection(DOCTORS_COL).doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Doctor not found' });

    const updates = {};
    if (opdStatus) updates.opdStatus = opdStatus;
    if (timings) updates.timings = timings;
    await ref.update(updates);
    res.json({ id: snap.id, ...snap.data(), ...updates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/appointments/availability', async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) return res.status(400).json({ error: 'doctorId and date required' });

    const snap = await db.collection(APPTS_COL).where('doctorId', '==', doctorId).get();
    const dayAppts = snap.docs
      .map((d) => d.data())
      .filter((a) => a.date === date && a.status !== 'Cancelled');

    const slots = SLOT_CONFIG.map((cfg) => {
      const bookedCount = dayAppts.filter((a) => a.slot === cfg.label).length;
      const remaining = Math.max(0, cfg.capacity - bookedCount);
      return {
        label: cfg.label,
        bookedCount,
        capacity: cfg.capacity,
        remaining,
        isFull: remaining === 0,
        estimatedTime: formatEstimatedTime(cfg.startHour, cfg.startMin, bookedCount),
      };
    });

    res.json({ slots });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/appointments', async (req, res) => {
  try {
    const { patientName, phone, age, gender, doctorId, doctorName, specialty, date, slot, reason, paymentStatus, fee } = req.body;
    if (!patientName || !phone || !doctorId || !date || !slot) {
      return res.status(400).json({ error: 'Patient name, phone, doctor, date, and slot are required' });
    }

    const snap = await db.collection(APPTS_COL).where('doctorId', '==', doctorId).get();
    const sameSlotCount = snap.docs
      .map((d) => d.data())
      .filter((a) => a.date === date && a.slot === slot && a.status !== 'Cancelled').length;

    const cfg = SLOT_CONFIG.find((c) => c.label === slot);
    if (cfg && sameSlotCount >= cfg.capacity) {
      return res.status(409).json({ error: 'This time slot is now FULL. Please choose another available slot.' });
    }

    const estimatedTime = cfg ? formatEstimatedTime(cfg.startHour, cfg.startMin, sameSlotCount) : slot;
    const tokenNo = `OPD-${Math.floor(100 + Math.random() * 900)}`;

    const newAppt = {
      tokenNo,
      patientName: patientName.trim(),
      phone: phone.trim(),
      age: age || '',
      gender: gender || 'Not specified',
      doctorId,
      doctorName,
      specialty,
      date,
      slot,
      estimatedTime,
      reason: (reason || '').trim(),
      status: 'Confirmed',
      paymentStatus: paymentStatus || 'Pay at Reception',
      fee: Number(fee) || 500,
      clinicalNotes: '',
      prescription: '',
      createdAt: new Date().toISOString(),
    };

    const ref = await db.collection(APPTS_COL).add(newAppt);
    res.status(201).json({ id: ref.id, ...newAppt });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/appointments/track', async (req, res) => {
  try {
    const query = (req.query.q || '').trim().toLowerCase();
    if (!query) return res.status(400).json({ error: 'Enter Token Number or Mobile Number' });

    const snap = await db.collection(APPTS_COL).get();
    const matches = snap.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter(
        (a) =>
          (a.tokenNo && a.tokenNo.toLowerCase() === query) ||
          (a.phone && a.phone.replace(/\s+/g, '').includes(query.replace(/\s+/g, '')))
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ appointments: matches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/appointments', verifyStaffOrAdmin, async (req, res) => {
  try {
    const snap = await db.collection(APPTS_COL).get();
    let appointments = snap.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (req.access.role === 'doctor' && req.access.doctorId) {
      appointments = appointments.filter((a) => a.doctorId === req.access.doctorId);
    }
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/appointments/:id', verifyStaffOrAdmin, async (req, res) => {
  try {
    const { status, paymentStatus, clinicalNotes, prescription } = req.body;
    const ref = db.collection(APPTS_COL).doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Appointment not found' });

    const updates = {};
    if (status !== undefined) updates.status = status;
    if (paymentStatus !== undefined) updates.paymentStatus = paymentStatus;
    if (clinicalNotes !== undefined) updates.clinicalNotes = clinicalNotes;
    if (prescription !== undefined) updates.prescription = prescription;

    await ref.update(updates);
    res.json({ id: snap.id, ...snap.data(), ...updates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/staff', verifyStaffOrAdmin, async (req, res) => {
  try {
    await ensureSeeded();
    const snap = await db.collection(STAFF_COL).get();
    res.json({ staff: snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/staff', verifyStaffOrAdmin, async (req, res) => {
  try {
    const { name, role, department, shift, status, phone } = req.body;
    if (!name || !role || !department) return res.status(400).json({ error: 'Name, role, and department required' });
    const member = { name, role, department, shift: shift || 'Morning (8 AM – 4 PM)', status: status || 'On Duty', phone: phone || '' };
    const ref = await db.collection(STAFF_COL).add(member);
    res.status(201).json({ id: ref.id, ...member });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/staff/:id', verifyStaffOrAdmin, async (req, res) => {
  try {
    const { status, shift, department } = req.body;
    const ref = db.collection(STAFF_COL).doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Staff member not found' });

    const updates = {};
    if (status !== undefined) updates.status = status;
    if (shift !== undefined) updates.shift = shift;
    if (department !== undefined) updates.department = department;

    await ref.update(updates);
    res.json({ id: snap.id, ...snap.data(), ...updates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => console.log(`Hospital API running on http://localhost:${PORT}`));
}

module.exports = app;
