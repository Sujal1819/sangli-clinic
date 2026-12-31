import { useEffect, useState } from 'react';
import { IndianRupee, ShieldPlus } from 'lucide-react';
import { api } from '../../api';

export default function AdminTab({ doctors, setDoctors, appointments, staff, setMsg }) {
  const [roles, setRoles] = useState(() => new Array());
  const [roleForm, setRoleForm] = useState({ email: '', name: '', role: 'reception', doctorId: '' });
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    specialty: '',
    qualification: 'MBBS, MD/MS',
    fee: 500,
    roomNo: 'OPD Room 104',
    email: '',
  });

  useEffect(() => {
    api.getRoles()
      .then((res) => setRoles(res.roles || new Array()))
      .catch(() => {});
  }, new Array());

  const totalRevenue = appointments
    .filter((a) => a.status !== 'Cancelled')
    .reduce((sum, a) => sum + (Number(a.fee) || 0), 0);

  const handleAssignRole = async (e) => {
    e.preventDefault();
    try {
      const saved = await api.assignRole(roleForm);
      setRoles((prev) => prev.filter((r) => r.email !== saved.email).concat(saved));
      setRoleForm({ email: '', name: '', role: 'reception', doctorId: '' });
      setMsg(`Assigned "${saved.role}" access to ${saved.email}`);
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      const created = await api.addDoctor(newDoctor);
      setDoctors((prev) => prev.concat(created));
      setNewDoctor({ name: '', specialty: '', qualification: 'MBBS, MD/MS', fee: 500, roomNo: 'OPD Room 104', email: '' });
      setMsg(`${created.name} added to Q9 Hospital Specialist Roster!`);
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase">Total OPD Bookings</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{appointments.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase">OPD Revenue</span>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1 flex items-center gap-1">
            <IndianRupee className="w-5 h-5" />
            {totalRevenue}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase">Active Specialists</span>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{doctors.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase">Staff On Duty</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {staff.filter((s) => s.status === 'On Duty').length} / {staff.length}
          </div>
        </div>
      </div>

      {/* Role & Access Control Manager */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <ShieldPlus className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-extrabold text-slate-900">Assign Role-Specific Portal Access</h2>
        </div>
        <form onSubmit={handleAssignRole} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            required
            type="email"
            placeholder="Staff / Doctor Email"
            value={roleForm.email}
            onChange={(e) => setRoleForm({ ...roleForm, email: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Staff / Doctor Name"
            value={roleForm.name}
            onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <select
            value={roleForm.role}
            onChange={(e) => setRoleForm({ ...roleForm, role: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white font-semibold"
          >
            <option value="reception">Reception Desk</option>
            <option value="doctor">Single-Doctor OPD</option>
            <option value="nurse">Nurse / Ward Staff</option>
            <option value="admin">Hospital Admin</option>
          </select>
          <select
            disabled={roleForm.role !== 'doctor'}
            value={roleForm.doctorId}
            onChange={(e) => setRoleForm({ ...roleForm, doctorId: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white disabled:opacity-50"
          >
            <option value="">Link Doctor Profile (if Doctor)</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700">
            Grant Access
          </button>
        </form>

        {roles.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {roles.map((r) => (
              <span key={r.email} className="text-xs bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full font-semibold text-slate-700">
                {r.email} → <strong className="text-blue-700 uppercase">{r.role}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Onboard New Specialist */}
      <form onSubmit={handleAddDoctor} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">Onboard New Specialist Doctor</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            required
            type="text"
            placeholder="Doctor Name (e.g., Dr. Vikram Joshi)"
            value={newDoctor.name}
            onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            required
            type="text"
            placeholder="Specialty (e.g., Pediatrics)"
            value={newDoctor.specialty}
            onChange={(e) => setNewDoctor({ ...newDoctor, specialty: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Qualifications (e.g., MBBS, MD)"
            value={newDoctor.qualification}
            onChange={(e) => setNewDoctor({ ...newDoctor, qualification: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            type="number"
            placeholder="OPD Fee (₹)"
            value={newDoctor.fee}
            onChange={(e) => setNewDoctor({ ...newDoctor, fee: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="OPD Room (e.g., Room 108)"
            value={newDoctor.roomNo}
            onChange={(e) => setNewDoctor({ ...newDoctor, roomNo: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            type="email"
            placeholder="Doctor Login Email (Auto-grants Doctor Access)"
            value={newDoctor.email}
            onChange={(e) => setNewDoctor({ ...newDoctor, email: e.target.value })}
            className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700">
          + Add Specialist to Hospital
        </button>
      </form>
    </div>
  );
}
