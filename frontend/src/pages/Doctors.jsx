import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Award, MapPin, Search } from 'lucide-react';
import { api } from '../api';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDoctors()
      .then((res) => setDoctors(res.doctors || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = doctors.filter((d) => {
    const matchText =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.specialty.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || d.opdStatus === filterStatus;
    return matchText && matchStatus;
  });

  const badgeStyle = (status) => {
    if (status === 'Available in OPD') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'In OT / Ward Rounds') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Real-Time Specialist Directory</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Our Doctors & Live OPD Status</h1>
        <p className="text-sm text-slate-600 mt-1">View specialist qualifications, consultation fees, and live OPD availability before booking.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="md:col-span-2 flex items-center gap-2 bg-white border border-slate-300 rounded-xl px-3.5 py-2.5">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by doctor name or specialty (ENT, Cardiology, Ortho...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-sm outline-none bg-transparent"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none"
        >
          <option value="All">All OPD Statuses</option>
          <option value="Available in OPD">Available in OPD</option>
          <option value="In OT / Ward Rounds">In OT / Ward Rounds</option>
          <option value="Off Duty">Off Duty</option>
        </select>
      </div>

      {loading ? (
        <p className="text-center py-12 text-slate-500">Loading specialist roster...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((doc) => (
            <div key={doc.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-5">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                  <div>
                    <Link to={`/doctors/${doc.slug}`} className="text-xl font-extrabold text-slate-900 hover:text-blue-700">
                      {doc.name}
                    </Link>
                    <p className="text-sm font-bold text-blue-700">{doc.specialty}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{doc.qualification}</p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${badgeStyle(doc.opdStatus)}`}>
                    {doc.opdStatus}
                  </span>
                </div>

                <p className="text-sm text-slate-600 mb-4">{doc.about}</p>

                <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                  <p className="flex items-center gap-2"><Award className="w-4 h-4 text-blue-600" /> {doc.experience} • Reg: {doc.regNo}</p>
                  <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-blue-600" /> {doc.roomNo}</p>
                  <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-blue-600" /> {doc.timings}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <div>
                  <span className="text-xs text-slate-500 block">OPD Consultation Fee</span>
                  <strong className="text-lg font-extrabold text-slate-900">₹{doc.fee}</strong>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/doctors/${doc.slug}`}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50"
                  >
                    Full Profile
                  </Link>
                  <Link
                    to={`/appointment?doctor=${doc.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Book OPD
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
