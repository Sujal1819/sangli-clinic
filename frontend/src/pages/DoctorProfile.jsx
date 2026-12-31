import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, Award, MapPin, CheckCircle2, ArrowLeft, PhoneCall } from 'lucide-react';
import { api } from '../api';
import { HOSPITAL_INFO } from '../data/hospitalData';

export default function DoctorProfile() {
  const { slug } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDoctors()
      .then((res) => {
        const found = (res.doctors || []).find((d) => d.slug === slug);
        setDoctor(found || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-500">Loading specialist profile...</div>;
  if (!doctor) return <div className="max-w-5xl mx-auto px-4 py-16 text-center">Doctor profile not found.</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link to="/doctors" className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:underline mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to All Specialists
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 to-blue-900 text-white p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 mb-3">
                {doctor.specialty}
              </span>
              <h1 className="text-3xl font-extrabold">{doctor.name}</h1>
              <p className="text-blue-200 font-semibold mt-1">{doctor.qualification}</p>
              <p className="text-xs text-slate-300 mt-1">{doctor.experience} • Medical Reg: {doctor.regNo}</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/15 text-right">
              <span className="text-xs text-slate-300 block">Live OPD Status</span>
              <strong className="text-sm font-extrabold text-emerald-300">{doctor.opdStatus}</strong>
              <span className="text-xs text-slate-300 block mt-2">Consultation Fee</span>
              <strong className="text-xl font-extrabold text-white">₹{doctor.fee}</strong>
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 mb-2">About Doctor & Clinical Expertise</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{doctor.about}</p>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-slate-900 mb-3">Procedures & Treatments Offered</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(doctor.services || []).map((srv) => (
                  <div key={srv} className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-sm font-semibold text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    {srv}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4 h-fit">
            <h3 className="font-extrabold text-slate-900">OPD Chamber & Schedule</h3>
            <div className="space-y-3 text-xs text-slate-700">
              <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-blue-600 shrink-0" /> {doctor.roomNo}</p>
              <p className="flex items-start gap-2"><Clock className="w-4 h-4 text-blue-600 shrink-0" /> {doctor.timings}</p>
              <p className="flex items-start gap-2"><Award className="w-4 h-4 text-blue-600 shrink-0" /> Cashless Mediclaim & UPI Accepted</p>
            </div>

            <Link
              to={`/appointment?doctor=${doctor.id}`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
            >
              <Calendar className="w-4 h-4" /> Book OPD Token
            </Link>
            <a
              href={`https://wa.me{HOSPITAL_INFO.whatsapp}?text=${encodeURIComponent(`Hello Q9 Hospital, I want to book an OPD appointment with ${doctor.name}.`)}`}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs border border-emerald-600 text-emerald-700 hover:bg-emerald-50 transition"
            >
              <PhoneCall className="w-4 h-4" /> Book via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
