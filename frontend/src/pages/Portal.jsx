import { useEffect, useState } from 'react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { ShieldCheck, LogIn, LogOut, Stethoscope, Users, ClipboardList, LayoutDashboard, Mail, Lock } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { api } from '../api';
import AdminTab from '../components/portal/AdminTab';
import ReceptionTab from '../components/portal/ReceptionTab';
import DoctorTab from '../components/portal/DoctorTab';
import StaffTab from '../components/portal/StaffTab';

export default function Portal() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [access, setAccess] = useState(null);
  const [checkingRole, setCheckingRole] = useState(false);
  const [tab, setTab] = useState('');
  const [doctors, setDoctors] = useState(() => new Array());
  const [appointments, setAppointments] = useState(() => new Array());
  const [staff, setStaff] = useState(() => new Array());
  const [selectedDocFilter, setSelectedDocFilter] = useState('ALL');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (!u) {
        setAccess(null);
        setTab('');
      }
    });
    return () => unsub();
  }, new Array());

  useEffect(() => {
    if (!user) return;
    setCheckingRole(true);
    api.getPortalMe()
      .then(async (me) => {
        setAccess(me);
        const defaultTab =
          me.role === 'admin' ? 'admin' : me.role === 'reception' ? 'reception' : me.role === 'doctor' ? 'doctor' : 'staff';
        setTab(defaultTab);
        if (me.doctorId) setSelectedDocFilter(me.doctorId);

        const [docRes, apptRes, staffRes] = await Promise.all([
          api.getDoctors(),
          api.getAppointments(),
          api.getStaff(),
        ]);
        setDoctors(docRes.doctors || new Array());
        setAppointments(apptRes.appointments || new Array());
        setStaff(staffRes.staff || new Array());
      })
      .catch(() => {
        setAccess({ role: 'unauthorized' });
      })
      .finally(() => setCheckingRole(false));
  }, [user]);

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleUpdateAppt = async (id, payload) => {
    try {
      const updated = await api.updateAppointment(id, payload);
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      setMsg('Patient record updated.');
    } catch (err) {
      setMsg(err.message);
    }
  };

  if (!authReady || checkingRole) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-500">Verifying hospital role & permissions...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md space-y-5">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 grid place-items-center mx-auto">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Hospital Staff & Doctor Portal</h1>
            <div className="text-xs text-slate-500">Role-protected access for Admin, Doctors, Reception & Nurses</div>
          </div>

          {msg && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">{msg}</div>}

          <form onSubmit={handleEmailAuth} className="space-y-3">
            <input
              required
              type="email"
              placeholder="Staff / Doctor Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
            <input
              required
              type="password"
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              <Mail className="w-4 h-4" />
              {isRegister ? 'Register Staff / Doctor Email' : 'Sign In with Email'}
            </button>
          </form>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs font-bold text-blue-700 hover:underline"
            >
              {isRegister ? 'Already registered? Sign In' : 'New staff/doctor? Register email (Admin approval required)'}
            </button>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-xs text-slate-400 font-semibold">OR</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            onClick={() => signInWithPopup(auth, googleProvider).catch((e) => setMsg(e.message))}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border border-slate-300 text-slate-800 hover:bg-slate-50 transition"
          >
            <LogIn className="w-4 h-4 text-blue-600" /> Continue with Google
          </button>
        </div>
      </div>
    );
  }
  if (!access || access.role === 'unauthorized') {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl p-8 border border-rose-200 shadow-md text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 grid place-items-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Access Pending Admin Approval</h1>
          <div className="text-sm text-slate-600">
            Your account (<strong>{user.email}</strong>) does not have an assigned Hospital Role yet. Please ask the Hospital Admin to grant you <strong>Doctor</strong>, <strong>Reception</strong>, or <strong>Nurse</strong> access.
          </div>
          <button
            onClick={() => signOut(auth)}
            className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const canSeeAdmin = access.role === 'admin';
  const canSeeReception = access.role === 'admin' || access.role === 'reception';
  const canSeeDoctor = access.role === 'admin' || access.role === 'doctor';
  const canSeeStaff = access.role === 'admin' || access.role === 'reception' || access.role === 'nurse';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-300 uppercase tracking-wider">
            Role: {access.role.toUpperCase()} • Q9 Multispeciality Operations
          </span>
          <h1 className="text-xl font-extrabold">Welcome, {user.displayName || user.email}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canSeeAdmin && (
            <button onClick={() => setTab('admin')} className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${tab === 'admin' ? 'bg-blue-600 text-white' : 'bg-white/10 text-white'}`}>
              <LayoutDashboard className="w-4 h-4" /> Admin Panel
            </button>
          )}
          {canSeeReception && (
            <button onClick={() => setTab('reception')} className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${tab === 'reception' ? 'bg-blue-600 text-white' : 'bg-white/10 text-white'}`}>
              <ClipboardList className="w-4 h-4" /> Reception Desk
            </button>
          )}
          {canSeeDoctor && (
            <button onClick={() => setTab('doctor')} className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${tab === 'doctor' ? 'bg-blue-600 text-white' : 'bg-white/10 text-white'}`}>
              <Stethoscope className="w-4 h-4" /> Single-Doctor OPD
            </button>
          )}
          {canSeeStaff && (
            <button onClick={() => setTab('staff')} className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${tab === 'staff' ? 'bg-blue-600 text-white' : 'bg-white/10 text-white'}`}>
              <Users className="w-4 h-4" /> Nurses & Staff
            </button>
          )}
          <button onClick={() => signOut(auth)} className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 inline-flex items-center gap-1">
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold flex items-center justify-between">
          <span>{msg}</span>
          <button onClick={() => setMsg('')} className="underline">Dismiss</button>
        </div>
      )}

      {tab === 'admin' && canSeeAdmin && (
        <AdminTab doctors={doctors} setDoctors={setDoctors} appointments={appointments} staff={staff} setMsg={setMsg} />
      )}
      {tab === 'reception' && canSeeReception && (
        <ReceptionTab doctors={doctors} appointments={appointments} setAppointments={setAppointments} onUpdateAppt={handleUpdateAppt} setMsg={setMsg} />
      )}
      {tab === 'doctor' && canSeeDoctor && (
        <DoctorTab doctors={doctors} setDoctors={setDoctors} appointments={appointments} onUpdateAppt={handleUpdateAppt} selectedDocFilter={selectedDocFilter} setSelectedDocFilter={setSelectedDocFilter} setMsg={setMsg} />
      )}
           {tab === 'staff' && canSeeStaff && (
        <StaffTab staff={staff} setStaff={setStaff} doctors={doctors} setAppointments={setAppointments} setMsg={setMsg} />
      )}
    </div>
  );
}
