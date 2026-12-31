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

async function verifyUser(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Login required' });
  try {
    req.user = await auth.verifyIdToken(token);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Sangli Multispecialty Hospital API' });
});

// 1. Public: Get all doctors & real-time OPD status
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

// 2. Protected: Doctor or Reception updates live OPD status
app.patch('/api/doctors/:id/status', verifyUser, async (req, res) => {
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

// 3. Public: Book an OPD appointment (Patient or Reception walk-in)
app.post('/api/appointments', async (req, res) => {
  try {
    const { patientName, phone, age, gender, doctorId, doctorName, specialty, date, slot, reason, paymentStatus, fee } = req.body;
    if (!patientName || !phone || !doctorId || !date || !slot) {
      return res.status(400).json({ error: 'Patient name, phone, doctor, date, and slot are required' });
    }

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

// 4. Protected: Get appointments (Reception sees all; individual Doctor sees theirs or all)
app.get('/api/appointments', verifyUser, async (req, res) => {
  try {
    const snap = await db.collection(APPTS_COL).get();
    const appointments = snap.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Protected: Reception queue status/payment OR Doctor clinical notes & e-prescription
app.patch('/api/appointments/:id', verifyUser, async (req, res) => {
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
// 5B. Protected (Admin): Add a new specialist doctor or edit fee/timings
app.post('/api/doctors', verifyUser, async (req, res) => {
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
      email: (email || '').trim(),
      about: about || `Consultant specialist in ${specialty} at Q9 Multispeciality Hospital, Sangli–Miraj.`,
      services: ['OPD Consultation', 'Diagnostic Evaluation', 'Follow-up Care'],
    };

    const ref = await db.collection(DOCTORS_COL).add(newDoc);
    res.status(201).json({ id: ref.id, ...newDoc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5C. Public: Patient self-service appointment & e-prescription lookup by Token or Phone
app.get('/api/appointments/track', async (req, res) => {
  try {
    const query = (req.query.q || '').trim().toLowerCase();
    if (!query) return res.status(400).json({ error: 'Enter your Token Number (e.g., OPD-412) or Mobile Number' });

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


// 6. Protected: Nurse & Staff Roster Management
app.get('/api/staff', verifyUser, async (req, res) => {
  try {
    await ensureSeeded();
    const snap = await db.collection(STAFF_COL).get();
    const staff = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ staff });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/staff', verifyUser, async (req, res) => {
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

app.patch('/api/staff/:id', verifyUser, async (req, res) => {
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
