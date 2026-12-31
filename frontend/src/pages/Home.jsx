import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, PhoneCall, CheckCircle2, Stethoscope, ShieldCheck, ArrowRight, Activity } from 'lucide-react';
import { api } from '../api';
import { DEPARTMENTS, HOSPITAL_INFO } from '../data/hospitalData';

export default function Home() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDoctors()
      .then((res) => setDoctors(res.doctors || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusBadge = (status) => {
    if (status === 'Available in OPD') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'In OT / Ward Rounds') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div>
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
              <Activity className="w-4 h-4" />
              24/7 Superspeciality Hospital & Trauma Care • Sangli–Miraj
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Trusted Multispeciality Healthcare with <span className="text-blue-400">Live Doctor OPD</span> Tracking
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Check real-time doctor OPD availability, view specialist credentials, and generate your instant OPD token number online before leaving home.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/appointment"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-blue-500 hover:bg-blue-400 text-slate-950 shadow-lg transition"
              >
                <Calendar className="w-4 h-4" />
                Book Online OPD Token
              </Link>
              <a
                href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition"
              >
                <PhoneCall className="w-4 h-4 text-rose-400" />
                24/7 Emergency Call
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white text-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h2 className="font-extrabold text-base text-slate-900">Live Doctor OPD Availability</h2>
                <p className="text-xs text-slate-500">Updated in real time by Hospital Desk</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                LIVE
              </span>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500 py-6 text-center">Loading real-time OPD board...</p>
            ) : (
              <div className="space-y-3">
                {doctors.map((doc) => (
                  <div key={doc.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
                    <div>
                      <Link to={`/doctors/${doc.slug}`} className="font-bold text-sm text-slate-900 hover:text-blue-700">
                        {doc.name}
                      </Link>
                      <p className="text-xs text-slate-500">{doc.specialty} • {doc.roomNo}</p>
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${statusBadge(doc.opdStatus)}`}>
                      {doc.opdStatus}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <Link
              to="/doctors"
              className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 transition"
            >
              View All Specialist Profiles <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Emergency & ICU', value: '24/7 Open' },
            { label: 'Speciality Wings', value: '12+ Depts' },
            { label: 'Sangli–Miraj Families', value: '25,000+' },
            { label: 'Cashless Mediclaim', value: '30+ TPAs' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-md border border-slate-200/80">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{stat.label}</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Centres of Excellence</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Multispeciality Departments</h2>
          </div>
          <Link to="/departments" className="text-sm font-bold text-blue-700 hover:underline inline-flex items-center gap-1">
            Explore All Departments <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DEPARTMENTS.map((dept) => (
            <div key={dept.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 grid place-items-center mb-4">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{dept.name}</h3>
                <p className="text-sm text-slate-600 mb-4">{dept.shortDesc}</p>
                <ul className="space-y-1.5 mb-5">
                  {dept.highlights.map((h) => (
                    <li key={h} className="text-xs font-medium text-slate-700 flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/appointment"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-800"
              >
                Book OPD Consultation <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pt-16">
        <div className="bg-[#0B1F3A] text-white rounded-3xl p-8 sm:p-10 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
              <ShieldCheck className="w-4 h-4" /> Hospital Operations Suite
            </span>
            <h3 className="text-2xl font-extrabold mb-2">Reception Desk, Individual Doctor Login & Nursing Roster</h3>
            <p className="text-sm text-slate-300">
              Authorized doctors can toggle their live OPD status and write e-prescriptions, while reception and nursing leads manage patient queues and ward shifts in real time.
            </p>
          </div>
          <Link
            to="/portal"
            className="px-6 py-3.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold text-sm transition shrink-0"
          >
            Open Hospital Portal
          </Link>
        </div>
      </section>
    </div>
  );
}
