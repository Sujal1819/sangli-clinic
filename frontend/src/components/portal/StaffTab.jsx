import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { api } from '../../api';
import PhoneBookingCard from './PhoneBookingCard';

export default function StaffTab({ staff, setStaff, doctors, setAppointments, setMsg }) {
  const [newStaff, setNewStaff] = useState({
    name: '',
    role: 'Staff Nurse',
    department: 'OPD Wing A',
    shift: 'Morning (8 AM – 4 PM)',
    phone: '',
  });

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      const added = await api.addStaff(newStaff);
      setStaff((prev) => prev.concat(added));
      setNewStaff({
        name: '',
        role: 'Staff Nurse',
        department: 'OPD Wing A',
        shift: 'Morning (8 AM – 4 PM)',
        phone: '',
      });
      setMsg('Staff member added to duty roster.');
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleStaffStatus = async (id, status) => {
    try {
      const updated = await api.updateStaff(id, { status });
      setStaff((prev) => prev.map((s) => (s.id === id ? updated : s)));
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <PhoneBookingCard doctors={doctors} setAppointments={setAppointments} setMsg={setMsg} />

      <form
        onSubmit={handleAddStaff}
        className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Staff / Nurse Name</label>
          <input
            required
            type="text"
            placeholder="Sister Kavita Patil"
            value={newStaff.name}
            onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Role</label>
          <select
            value={newStaff.role}
            onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          >
            <option>Staff Nurse</option>
            <option>Head Nurse</option>
            <option>ICU Nurse</option>
            <option>Receptionist</option>
            <option>Lab Technician</option>
            <option>Ward Boy / Support</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Wing / Ward</label>
          <input
            required
            type="text"
            value={newStaff.department}
            onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Shift</label>
          <select
            value={newStaff.shift}
            onChange={(e) => setNewStaff({ ...newStaff, shift: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          >
            <option>Morning (8 AM – 4 PM)</option>
            <option>Evening (4 PM – 12 AM)</option>
            <option>Night (12 AM – 8 AM)</option>
          </select>
        </div>
        <button
          type="submit"
          className="py-2.5 px-4 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 inline-flex items-center justify-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" /> Add to Roster
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3.5">Staff / Nurse</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Ward / Station</th>
              <th className="p-3.5">Shift Timing</th>
              <th className="p-3.5">Live Duty Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staff.map((s) => (
              <tr key={s.id}>
                <td className="p-3.5 font-bold text-slate-900">{s.name}</td>
                <td className="p-3.5 text-slate-700">{s.role}</td>
                <td className="p-3.5 text-slate-600">{s.department}</td>
                <td className="p-3.5 text-xs text-slate-600">{s.shift}</td>
                <td className="p-3.5">
                  <select
                    value={s.status}
                    onChange={(e) => handleStaffStatus(s.id, e.target.value)}
                    className="border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-bold bg-white"
                  >
                    <option>On Duty</option>
                    <option>Scheduled</option>
                    <option>On Break</option>
                    <option>Off Duty</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
