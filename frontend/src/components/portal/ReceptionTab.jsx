import { useState } from 'react';
import { PhoneCall } from 'lucide-react';
import { api } from '../../api';

export default function ReceptionTab({ doctors, appointments, setAppointments, onUpdateAppt, setMsg }) {
  const [walkIn, setWalkIn] = useState({ patientName: '', phone: '', doctorId: doctors[0]?.id || '', slot: 'Walk-In Immediate' });

  const handleWalkIn = async (e) => {
    e.preventDefault();
    const docId = walkIn.doctorId || doctors[0]?.id;
    const doc = doctors.find((d) => d.id === docId);
    try {
      const created = await api.bookAppointment({
        ...walkIn,
        doctorId: docId,
        doctorName: doc?.name || 'OPD Doctor',
        specialty: doc?.specialty || 'General',
        date: new Date().toISOString().split('T')[0],
        paymentStatus: 'Paid (Cash/UPI)',
        fee: doc?.fee || 500,
      });
      setAppointments((prev) => [created, ...prev]);
      setWalkIn({ ...walkIn, patientName: '', phone: '' });
      setMsg(`Walk-in Token ${created.tokenNo} generated!`);
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleWalkIn} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Walk-In Patient Name</label>
          <input
            required
            type="text"
            placeholder="Patient Name"
            value={walkIn.patientName}
            onChange={(e) => setWalkIn({ ...walkIn, patientName: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
          <input
            required
            type="tel"
            placeholder="98230XXXXX"
            value={walkIn.phone}
            onChange={(e) => setWalkIn({ ...walkIn, phone: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Assign Specialist</label>
          <select
            value={walkIn.doctorId || doctors[0]?.id || ''}
            onChange={(e) => setWalkIn({ ...walkIn, doctorId: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>{d.name} (₹{d.fee})</option>
            ))}
          </select>
        </div>
        <button type="submit" className="py-2.5 px-4 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700">
          + Issue Walk-In OPD Token
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3.5">Token</th>
              <th className="p-3.5">Patient</th>
              <th className="p-3.5">Specialist</th>
              <th className="p-3.5">Billing</th>
              <th className="p-3.5">Queue Status</th>
              <th className="p-3.5">Patient Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {appointments.map((a) => {
              const digits = (a.phone || '').replace(/\D/g, '');
              const waPhone = digits.length === 10 ? `91${digits}` : digits;
              const waText = `Hello ${a.patientName}, your Q9 Hospital OPD Token *${a.tokenNo}* with *${a.doctorName}* is currently *${a.status}*.`;
              return (
                <tr key={a.id}>
                  <td className="p-3.5 font-extrabold text-blue-700">{a.tokenNo}</td>
                  <td className="p-3.5">
                    <div className="font-bold text-slate-900">{a.patientName}</div>
                    <div className="text-xs text-slate-500">{a.phone}</div>
                  </td>
                  <td className="p-3.5 text-xs font-semibold text-slate-700">{a.doctorName}</td>
                  <td className="p-3.5">
                    <select
                      value={a.paymentStatus}
                      onChange={(e) => onUpdateAppt(a.id, { paymentStatus: e.target.value })}
                      className="border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold bg-white"
                    >
                      <option>Pay at Reception</option>
                      <option>Paid (Cash/UPI)</option>
                      <option>Cashless Mediclaim</option>
                    </select>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={a.status}
                      onChange={(e) => onUpdateAppt(a.id, { status: e.target.value })}
                      className="border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold bg-white"
                    >
                      <option>Confirmed</option>
                      <option>Waiting in OPD</option>
                      <option>With Doctor</option>
                      <option>Completed</option>
                      <option>Cancelled</option>
                    </select>
                  </td>
                  <td className="p-3.5">
                    {waPhone && (
                      <a
                        href={`https://wa.me{waPhone}?text=${encodeURIComponent(waText)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                      >
                        <PhoneCall className="w-3.5 h-3.5" /> WhatsApp Alert
                      </a>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
