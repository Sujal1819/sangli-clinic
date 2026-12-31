import { Link } from 'react-router-dom';
import { Stethoscope, CheckCircle2, Calendar } from 'lucide-react';
import { DEPARTMENTS } from '../data/hospitalData';

export default function Departments() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Clinical Wings</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Multispeciality Departments</h1>
        <p className="text-sm text-slate-600 mt-1">Comprehensive outpatient, surgical, and critical care facilities in Sangli–Miraj.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DEPARTMENTS.map((dept) => (
          <div key={dept.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 grid place-items-center mb-4">
                <Stethoscope className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 mb-2">{dept.name}</h2>
              <p className="text-sm text-slate-600 mb-4">{dept.shortDesc}</p>
              <ul className="space-y-2 mb-6">
                {dept.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/appointment"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700"
            >
              <Calendar className="w-3.5 h-3.5" /> Book OPD Consultation
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
