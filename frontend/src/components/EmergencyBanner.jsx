import { PhoneCall, Clock, MapPin } from 'lucide-react';
import { HOSPITAL_INFO } from '../data/hospitalData';

export default function EmergencyBanner() {
  return (
    <div className="bg-[#0B1F3A] text-slate-100 text-xs border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-rose-400 font-semibold">
            <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
            24/7 Emergency & Ambulance: {HOSPITAL_INFO.emergencyPhone}
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-blue-400" />
            Vishrambag, Sangli–Miraj Road
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-300">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            OPD: 10 AM – 2 PM | 5:30 PM – 9 PM
          </span>
        </div>
      </div>
    </div>
  );
}
