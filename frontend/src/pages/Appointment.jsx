import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, PhoneCall } from 'lucide-react';
import { api } from '../api';
import { HOSPITAL_INFO } from '../data/hospitalData';

export default function Appointment() {
  const [searchParams] = useSearchParams();
  const preselectedDoc = searchParams.get('doctor') || '';

  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    patientName: '',
    phone: '',
    age: '',
    gender: 'Male',
    doctorId: preselectedDoc,
    date: new Date().toISOString().split('T')[0],
    slot: '10:30 AM – 12:30 PM (Morning OPD)',
    reason: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getDoctors().then((res) => {
      const list = res.doctors || [];
      setDoctors(list);
      if (!form.doctorId && list.length > 0) {
        setForm((prev) => ({ ...prev, doctorId: preselectedDoc || list[0].id }));
      }
    });
  }, []);

  const selectedDoctor = doctors.find((d) => d.id === form.doctorId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.bookAppointment({
        ...form,
        doctorName: selectedDoctor?.name || 'Specialist Doctor',
        specialty: selectedDoctor?.specialty || 'General OPD',
        fee: selectedDoctor?.fee || 500,
      });
      setBooked(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (booked) {
    const waText = `Hello Q9 Hospital, my OPD Token is *${booked.tokenNo}* for *${booked.doctorName}* on *${booked.date}* (${booked.slot}). Patient: ${booked.patientName} (${booked.phone}).`;
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-800 border border-blue-200">
            Token Number: {booked.tokenNo}
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900">OPD Appointment Confirmed!</h2>
          <p className="text-sm text-slate-600">
            Booked for <strong>{booked.patientName}</strong> with <strong>{booked.doctorName}</strong> ({booked.specialty}) on <strong>{booked.date}</strong> during <strong>{booked.slot}</strong>.
          </p>
          <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={`https://wa.me{HOSPITAL_INFO.whatsapp}?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <PhoneCall className="w-4 h-4" /> Send Token on WhatsApp
            </a>
            <button
              onClick={() => setBooked(null)}
              className="px-5 py-3 rounded-xl font-bold text-sm border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Book Another Patient
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Instant Digital Queue</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Book OPD Appointment</h1>
        <p className="text-sm text-slate-600 mt-1">Reserve your OPD slot online and receive an immediate token number.</p>
      </div>

      {error && <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Patient Full Name *</label>
            <input
              required
              type="text"
              placeholder="e.g., Rajesh Kulkarni"
              value={form.patientName}
              onChange={(e) => setForm({ ...form, patientName: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Mobile / WhatsApp Number *</label>
            <input
              required
              type="tel"
              placeholder="e.g., 98230XXXXX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Age</label>
            <input
              type="number"
              placeholder="e.g., 34"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none bg-white"
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Preferred Date *</label>
            <input
              required
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Specialist Doctor *</label>
            <select
              required
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none bg-white"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.specialty} (₹{d.fee})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">OPD Time Slot *</label>
            <select
              value={form.slot}
              onChange={(e) => setForm({ ...form, slot: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none bg-white"
            >
              <option>10:30 AM – 12:30 PM (Morning OPD)</option>
              <option>12:30 PM – 02:00 PM (Afternoon OPD)</option>
              <option>05:30 PM – 07:30 PM (Evening OPD)</option>
              <option>07:30 PM – 09:00 PM (Late Evening OPD)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Symptoms / Reason for Visit (Optional)</label>
          <textarea
            rows={3}
            placeholder="Briefly describe symptoms or attach referral notes..."
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
          />
        </div>

        <button
          disabled={submitting}
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
        >
          <Calendar className="w-4 h-4" />
          {submitting ? 'Generating OPD Token...' : `Confirm OPD Appointment${selectedDoctor ? ` (₹${selectedDoctor.fee})` : ''}`}
        </button>
      </form>
    </div>
  );
}
