import { useState } from 'react';
import { PhoneCall, CalendarPlus } from 'lucide-react';
import { api } from '../../api';

export default function PhoneBookingCard({ doctors, setAppointments, setMsg }) {
  const [callBooking, setCallBooking] = useState({
    patientName: '',
    phone: '',
    doctorId: '',
    date: new Date().toISOString().split('T')[0],
    slot: '10:30 AM – 12:30 PM (Morning OPD)',
    reason: 'Phone Call Booking',
  });
  const [lastCallToken, setLastCallToken] = useState(null);

  const handlePhoneBooking = async (e) => {
    e.preventDefault();
    const docId = callBooking.doctorId || (doctors && doctors[0]?.id);
    const doc = (doctors || []).find((d) => d.id === docId);
    try {
      const created = await api.bookAppointment({
        ...callBooking,
        doctorId: docId,
        doctorName: doc?.name || 'OPD Specialist',
        specialty: doc?.specialty || 'General OPD',
        fee: doc?.fee || 500,
        paymentStatus: 'Pay at Reception (Phone Booking)',
      });
      if (setAppointments) setAppointments((prev) => new Array(created).concat(prev));
      setLastCallToken(created);
      setCallBooking({ ...callBooking, patientName: '', phone: '' });
      setMsg(`Phone-call OPD Token ${created.tokenNo} added to ${created.doctorName}'s queue!`);
    } catch (err) {
      setMsg(err.message);
    }
  };

  const buildWhatsAppUrl = (appt) => {
    const digits = (appt.phone || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const text = `Hello ${appt.patientName}, your Q9 Multispeciality Hospital phone appointment is confirmed! Token: *${appt.tokenNo}*, Doctor: *${appt.doctorName}*, Date: *${appt.date}* (${appt.slot}, Est. Time: ${appt.estimatedTime || appt.slot}).`;
    return 'https://wa.me' + waPhone + '?text=' + encodeURIComponent(text);
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-blue-200 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarPlus className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-extrabold text-slate-900">
            Log Phone-Call OPD Appointment (Syncs to Doctor Queue)
          </h2>
        </div>
        {lastCallToken && (
          <a
            href={buildWhatsAppUrl(lastCallToken)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
          >
            <PhoneCall className="w-3.5 h-3.5" /> Send Token {lastCallToken.tokenNo} on WhatsApp
          </a>
        )}
      </div>

      <form onSubmit={handlePhoneBooking} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Caller / Patient Name *</label>
          <input
            required
            type="text"
            placeholder="Patient Name"
            value={callBooking.patientName}
            onChange={(e) => setCallBooking({ ...callBooking, patientName: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Patient WhatsApp No *</label>
          <input
            required
            type="tel"
            placeholder="98230XXXXX"
            value={callBooking.phone}
            onChange={(e) => setCallBooking({ ...callBooking, phone: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Doctor *</label>
          <select
            value={callBooking.doctorId || (doctors && doctors[0]?.id) || ''}
            onChange={(e) => setCallBooking({ ...callBooking, doctorId: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          >
            {(doctors || []).map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Date *</label>
          <input
            required
            type="date"
            value={callBooking.date}
            onChange={(e) => setCallBooking({ ...callBooking, date: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">OPD Slot *</label>
          <select
            value={callBooking.slot}
            onChange={(e) => setCallBooking({ ...callBooking, slot: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          >
            <option>10:30 AM – 12:30 PM (Morning OPD)</option>
            <option>12:30 PM – 02:00 PM (Afternoon OPD)</option>
            <option>05:30 PM – 07:30 PM (Evening OPD)</option>
            <option>07:30 PM – 09:00 PM (Late Evening OPD)</option>
          </select>
        </div>
        <button type="submit" className="py-2.5 px-4 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700">
          + Book & Generate Token
        </button>
      </form>
    </div>
  );
}
