import { MapPin, Phone, Mail, Clock, PhoneCall } from 'lucide-react';
import { HOSPITAL_INFO } from '../data/hospitalData';

export default function Contact() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Reach Us 24/7</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Hospital Location & Emergency Desk</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm text-slate-900">Hospital Address</h3>
              <p className="text-sm text-slate-600 mt-0.5">{HOSPITAL_INFO.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm text-slate-900">OPD & 24/7 Ambulance Numbers</h3>
              <p className="text-sm text-slate-600 mt-0.5">OPD Desk: {HOSPITAL_INFO.phone}</p>
              <p className="text-sm font-bold text-rose-600">Emergency: {HOSPITAL_INFO.emergencyPhone}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm text-slate-900">OPD & Visiting Hours</h3>
              <p className="text-sm text-slate-600 mt-0.5">Morning OPD: 10:00 AM – 02:00 PM</p>
              <p className="text-sm text-slate-600">Evening OPD: 05:30 PM – 09:00 PM | ICU: 24/7</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm text-slate-900">Email & Mediclaim Desk</h3>
              <p className="text-sm text-slate-600 mt-0.5">{HOSPITAL_INFO.email}</p>
            </div>
          </div>
        </div>

        <div className="bg-[#0B1F3A] text-white rounded-3xl p-7 flex flex-col justify-between space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-400/30 mb-3">
              24/7 Trauma & Cardiac Ambulance
            </span>
            <h2 className="text-2xl font-extrabold mb-2">Need Immediate Medical Assistance?</h2>
            <p className="text-sm text-slate-300">
              Our emergency casualty and ICU team in Vishrambag (Sangli–Miraj Road) is staffed round the clock with ventilators, 2D Echo, and pathology support.
            </p>
          </div>
          <a
            href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm bg-rose-600 hover:bg-rose-500 text-white transition"
          >
            <PhoneCall className="w-4 h-4" /> Call Emergency Desk Now
          </a>
        </div>
      </div>
    </div>
  );
}
