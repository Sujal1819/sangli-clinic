import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Clock, CheckCircle2, FileText, PhoneCall, CalendarPlus, History } from 'lucide-react';
import { api } from '../api';
import { HOSPITAL_INFO } from '../data/hospitalData';

export default function TrackAppointment() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.trackAppointment(query);
      setResults(res.appointments || []);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8 text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Patient Medical History & Follow-Up Guide</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Track Visits & Book Next Treatment</h1>
        <div className="text-sm text-slate-600 mt-1">
          Enter your <strong>Mobile Number</strong> to view all past checkups, prescriptions, and book your next follow-up treatment in 1 click.
        </div>
      </div>

      <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="flex-1 flex items-center gap-2 bg-white border border-slate-300 rounded-xl px-4 py-3 shadow-sm">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            required
            type="text"
            placeholder="Enter Registered Mobile Number or Token (OPD-XXX)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-sm outline-none bg-transparent"
          />
        </div>
        <button
          disabled={loading}
          type="submit"
          className="px-6 py-3 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
        >
          {loading ? 'Loading History...' : 'View My History'}
        </button>
      </form>

      {error && <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm mb-4">{error}</div>}

      {searched && results.length === 0 && (
        <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-3">
          <div className="text-sm text-slate-600">
            No previous visits found for <strong>"{query}"</strong>. Ready for your first consultation?
          </div>
          <Link
            to="/appointment"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
          >
            <CalendarPlus className="w-4 h-4" /> Book First OPD Appointment
          </Link>
        </div>
      )}

      {results.length > 0 && (
        <div className="mb-5 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
            <History className="w-4 h-4 text-blue-700" />
            <span>Showing {results.length} logged visit(s) for {results[0].patientName}</span>
          </div>
          <Link
            to={`/appointment?doctor=${results[0].doctorId}&name=${encodeURIComponent(results[0].patientName)}&phone=${encodeURIComponent(results[0].phone)}&followup=1`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-sm"
          >
            <CalendarPlus className="w-4 h-4" /> Book Next Follow-Up Treatment
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {results.map((appt) => (
          <div key={appt.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                    Token: {appt.tokenNo}
                  </span>
                  {appt.estimatedTime && (
                    <span className="text-xs font-bold text-slate-500">Est. Time: {appt.estimatedTime}</span>
                  )}
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 mt-2">{appt.patientName}</h2>
                <div className="text-xs text-slate-500">{appt.doctorName} ({appt.specialty}) • {appt.date} • {appt.slot}</div>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Clock className="w-3.5 h-3.5" /> {appt.status}
                </span>
                <div className="text-xs font-semibold text-slate-500 mt-1.5">Billing: {appt.paymentStatus} (₹{appt.fee})</div>
              </div>
            </div>

            {appt.clinicalNotes || appt.prescription ? (
              <div className="bg-blue-50/60 rounded-2xl p-4 border border-blue-100 space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-blue-800 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" /> Past Treatment Summary & e-Prescription
                </h3>
                {appt.clinicalNotes && <div className="text-xs text-slate-800"><strong>Diagnosis / Treatment:</strong> {appt.clinicalNotes}</div>}
                {appt.prescription && <div className="text-xs text-slate-800 whitespace-pre-line"><strong>Rx / Medicines:</strong> {appt.prescription}</div>}
              </div>
            ) : (
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                Treatment notes & e-prescription will appear here once your checkup finishes.
              </div>
            )}

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <Link
                to={`/appointment?doctor=${appt.doctorId}&name=${encodeURIComponent(appt.patientName)}&phone=${encodeURIComponent(appt.phone)}&followup=1`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
              >
                <CalendarPlus className="w-3.5 h-3.5" /> Book Follow-Up with {appt.doctorName}
              </Link>
              <a
                href={`https://wa.me{HOSPITAL_INFO.whatsapp}?text=${encodeURIComponent(`Hello Q9 Hospital Reception, please share an update on my OPD Token ${appt.tokenNo} (${appt.patientName}).`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
              >
                <PhoneCall className="w-3.5 h-3.5" /> Ask Reception on WhatsApp
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
