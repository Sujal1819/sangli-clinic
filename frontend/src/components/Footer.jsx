import { Link } from 'react-router-dom';
import { HeartPulse, Phone, Mail, MapPin } from 'lucide-react';
import { HOSPITAL_INFO } from '../data/hospitalData';

export default function Footer() {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2.5 text-white font-bold text-lg mb-3">
            <HeartPulse className="w-6 h-6 text-blue-400" />
            {HOSPITAL_INFO.name}
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            24/7 Emergency, Critical Care ICU, and Multispeciality OPD serving Sangli, Miraj, and Kupwad with transparent care and real-time doctor availability.
          </p>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/doctors" className="hover:text-blue-400">Doctors & Live OPD Status</Link></li>
            <li><Link to="/departments" className="hover:text-blue-400">Speciality Departments</Link></li>
            <li><Link to="/appointment" className="hover:text-blue-400">Book Online OPD Token</Link></li>
            <li><Link to="/portal" className="hover:text-blue-400">Reception, Doctor & Nurse Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-3">Hospital Contact</h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>{HOSPITAL_INFO.address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-blue-400" />
              <span>OPD: {HOSPITAL_INFO.phone} | Emergency: {HOSPITAL_INFO.emergencyPhone}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-400" />
              <span>{HOSPITAL_INFO.email}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {HOSPITAL_INFO.name}. All rights reserved.
      </div>
    </footer>
  );
}
