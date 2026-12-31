import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Calendar, CheckCircle2, PhoneCall, Stethoscope, Clock, CreditCard } from 'lucide-react';
import { api } from '../api';
import { HOSPITAL_INFO } from '../data/hospitalData';

export default function Appointment() {
  const [searchParams] = useSearchParams();
  const preselectedDoc = searchParams.get('doctor') || '';
  const prefilledName = searchParams.get('name') || '';
  const prefilledPhone = searchParams.get('phone') || '';
  const isFollowUp = searchParams.get('followup') === '1';

  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [form, setForm] = useState({
    patientName: prefilledName,
    phone: prefilledPhone,
    age: '',
    gender: 'Male',
    doctorId: preselectedDoc,
    date: new Date().toISOString().split('T')[0],
    slot: '10:30 AM – 12:30 PM (Morning OPD)',
    reason: isFollowUp ? 'Follow-Up Treatment Visit' : '',
    paymentStatus: 'Pay at Hospital Reception',
  });
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getDoctors()
      .then((res) => {
        const list = res.doctors || [];
        setDoctors(list);
        if (list.length > 0) {
          setForm((prev) => ({
            ...prev,
            doctorId: preselectedDoc || prev.doctorId || list[0].id,
          }));
        }
      })
      .catch((err) => setError(`Unable to load specialists: ${err.message}`))
      .finally(() => setLoadingDocs(false));
  }, [preselectedDoc]);

  useEffect(() => {
    if (!form.doctorId || !form.date) return;
    api.getAvailability(form.doctorId, form.date)
      .then((res) => {
        const list = res.slots || [];
        setSlots(list);
        const firstOpen = list.find((s) => !s.isFull);
        if (firstOpen) {
          setForm((prev) => ({ ...prev, slot: firstOpen.label }));
        }
      })
      .catch(() => {});
  }, [form.doctorId, form.date]);

  const selectedDoctor = doctors.find((d) => d.id === form.doctorId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDoctor) {
      setError('Please select a specialist doctor first.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.bookAppointment({
        ...form,
        doctorName: selectedDoctor.name,
        specialty: selectedDoctor.specialty,
        fee: selectedDoctor.fee || 500,
      });
      setBooked(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (booked) {
    const waText = `Hello Q9 Hospital, my OPD Token is *${booked.tokenNo}* for *${booked.doctorName}* on *${booked.date}* (${booked.slot}, Est. Reporting: ${booked.estimatedTime}). Patient: ${booked.patientName} (${booked.phone}).`;
    const waLink = 'https://wa.me' + HOSPITAL_INFO.whatsapp + '?text=' + encodeURIComponent(waText);
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-800 border border-blue-200">
              Token: {booked.tokenNo}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200">
              Est. Reporting Time: {booked.estimatedTime}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">OPD Appointment Confirmed!</h2>
          <div className="text-sm text-slate-600">
            Booked for <strong>{booked.patientName}</strong> with <strong>{booked.doctorName}</strong> ({booked.specialty}) on <strong>{booked.date}</strong> ({booked.slot}).
          </div>
          <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={waLink}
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
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
          {isFollowUp ? 'Guided Follow-Up Treatment Booking' : 'Live Slot Capacity & Queue'}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
          {isFollowUp ? 'Book Next Follow-Up Visit' : 'Book OPD Appointment'}
        </h1>
        <div className="text-sm text-slate-600 mt-1">
          See remaining slots and your estimated checkup time before confirming.
        </div>
      </div>

      {error && <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-700">Select Specialist Doctor *</label>
            <Link to="/doctors" className="text-xs font-bold text-blue-700 hover:underline">
              View All Doctor Profiles →
            </Link>
          </div>
          <select
            required
            disabled={loadingDocs || doctors.length === 0}
            value={form.doctorId}
            onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-3 text-sm font-semibold outline-none bg-white focus:border-blue-600"
          >
            {loadingDocs ? (
              <option value="">Loading specialist doctors...</option>
            ) : (
              doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.specialty} (₹{d.fee})
                </option>
              ))
            )}
          </select>

          {selectedDoctor && (
            <div className="mt-2.5 p-3 rounded-xl bg-blue-50/70 border border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Stethoscope className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{selectedDoctor.qualification} • {selectedDoctor.roomNo}</span>
              </div>
              <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {selectedDoctor.opdStatus}
              </span>
            </div>
          )}
        </div>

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

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Choose Available OPD Time Slot *</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {slots.map((s) => (
              <button
                key={s.label}
                type="button"
                disabled={s.isFull}
                onClick={() => setForm({ ...form, slot: s.label })}
                className={`p-3 rounded-xl border text-left transition ${
                  s.isFull
                    ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
                    : form.slot === s.label
                    ? 'bg-blue-50 border-blue-600 ring-1 ring-blue-600'
                    : 'bg-white border-slate-300 hover:border-blue-400'
                }`}
              >
                <div className="font-bold text-xs text-slate-900">{s.label}</div>
                <div className="mt-1 flex items-center justify-between text-[11px]">
                  <span className={s.isFull ? 'font-bold text-rose-600' : 'font-bold text-emerald-700'}>
                    {s.isFull ? 'SLOT FULL' : `${s.remaining}/${s.capacity} slots left`}
                  </span>
                  {!s.isFull && (
                    <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
                      <Clock className="w-3 h-3 text-blue-600" /> Est: {s.estimatedTime}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Payment Mode (Future Payment Gateway Ready) */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Payment Option</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl border border-blue-600 bg-blue-50/60 text-xs font-bold text-slate-900 flex items-center justify-between">
              <span>Pay at Hospital Reception (Cash / UPI)</span>
              <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-blue-600 text-white">Selected</span>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-400 flex items-center justify-between cursor-not-allowed">
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" /> Online Payment Gateway (UPI / Card)
              </span>
              <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-600">Coming Soon</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Symptoms / Reason for Visit (Optional)</label>
          <textarea
            rows={2}
            placeholder="Briefly describe symptoms..."
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
          />
        </div>

        <button
          disabled={submitting || loadingDocs}
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition disabled:opacity-60"
        >
          <Calendar className="w-4 h-4" />
          {submitting ? 'Generating OPD Token...' : `Confirm OPD Appointment${selectedDoctor ? ` (₹${selectedDoctor.fee})` : ''}`}
        </button>
      </form>
    </div>
  );
}
