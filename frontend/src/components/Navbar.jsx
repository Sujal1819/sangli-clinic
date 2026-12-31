import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { HeartPulse, Menu, X, Calendar, ShieldCheck } from 'lucide-react';
import { HOSPITAL_INFO } from '../data/hospitalData';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/doctors', label: 'Doctors & Live OPD' },
    { to: '/departments', label: 'Departments' },
    { to: '/faq', label: 'Patient FAQs' },
    { to: '/contact', label: 'Contact' },
  ];

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-semibold transition ${
      isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:text-blue-700 hover:bg-slate-50'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white grid place-items-center shadow-sm">
            <HeartPulse className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-extrabold text-slate-900 text-base leading-tight">
              {HOSPITAL_INFO.name}
            </span>
            <span className="block text-[11px] font-medium text-blue-700">
              Sangli–Miraj Superspeciality Care
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <Link
            to="/portal"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
          >
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            Staff / Doctor Portal
          </Link>
          <Link
            to="/appointment"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
          >
            <Calendar className="w-4 h-4" />
            Book Appointment
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50"
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            <Link
              to="/portal"
              onClick={() => setOpen(false)}
              className="w-full text-center py-2.5 rounded-xl text-sm font-bold border border-slate-300 text-slate-700"
            >
              Staff / Doctor Portal
            </Link>
            <Link
              to="/appointment"
              onClick={() => setOpen(false)}
              className="w-full text-center py-2.5 rounded-xl text-sm font-bold bg-blue-600 text-white"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
