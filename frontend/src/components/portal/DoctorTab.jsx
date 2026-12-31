import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../../api';

export default function DoctorTab({ doctors, setDoctors, appointments, onUpdateAppt, selectedDocFilter, setSelectedDocFilter, setMsg }) {
  const [notesDraft, setNotesDraft] = useState({});

  const handleStatusToggle = async (docId, opdStatus) => {
    try {
      const updated = await api.updateDoctorStatus(docId, { opdStatus });
      setDoctors((prev) => prev.map((d) => (d.id === docId ? updated : d)));
      setMsg(`Updated live OPD status to "${opdStatus}"`);
    } catch (err) {
      setMsg(err.message);
    }
  };

  const list = selectedDocFilter === 'ALL' ? appointments : appointments.filter((a) => a.doctorId === selectedDocFilter);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {doctors.map((doc) => (
          <div key={doc.id} className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-sm text-slate-900">{doc.name}</h3>
              <div className="text-xs text-slate-500">{doc.specialty} • {doc.roomNo}</div>
            </div>
            <select
              value={doc.opdStatus}
              onChange={(e) => handleStatusToggle(doc.id, e.target.value)}
              className="border border-blue-300 bg-blue-50 text-blue-900 rounded-xl px-3 py-2 text-xs font-extrabold"
            >
              <option>Available in OPD</option>
              <option>In OT / Ward Rounds</option>
              <option>Off Duty</option>
            </select>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-900">Doctor Patient Queue & e-Prescription</h2>
        <select
          value={selectedDocFilter}
          onChange={(e) => setSelectedDocFilter(e.target.value)}
          className="border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold bg-white"
        >
          <option value="ALL">All Doctors Queue</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>{d.name} Only</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((appt) => {
          const draft = notesDraft[appt.id] || { clinicalNotes: appt.clinicalNotes || '', prescription: appt.prescription || '' };
          return (
            <div key={appt.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-blue-50 text-blue-800">{appt.tokenNo}</span>
                <span className="text-xs font-bold text-slate-500">{appt.status}</span>
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">{appt.patientName} ({appt.age || 'N/A'} yrs, {appt.gender})</h3>
                <div className="text-xs text-slate-500">Doctor: {appt.doctorName} • Reason: {appt.reason || 'Routine OPD'}</div>
              </div>
              <textarea
                rows={2}
                placeholder="Clinical diagnosis / vitals..."
                value={draft.clinicalNotes}
                onChange={(e) => setNotesDraft({ ...notesDraft, [appt.id]: { ...draft, clinicalNotes: e.target.value } })}
                className="w-full border border-slate-300 rounded-xl p-2.5 text-xs"
              />
              <textarea
                rows={2}
                placeholder="e-Prescription medicines & dosage..."
                value={draft.prescription}
                onChange={(e) => setNotesDraft({ ...notesDraft, [appt.id]: { ...draft, prescription: e.target.value } })}
                className="w-full border border-slate-300 rounded-xl p-2.5 text-xs"
              />
              <button
                onClick={() => onUpdateAppt(appt.id, { ...draft, status: 'Completed' })}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                <CheckCircle2 className="w-4 h-4" /> Save Clinical Notes & Mark Completed
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
