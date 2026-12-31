import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { HOSPITAL_FAQS } from '../data/hospitalData';

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Patient Helpdesk</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Frequently Asked Questions</h1>
      </div>

      <div className="space-y-3">
        {HOSPITAL_FAQS.map((item, idx) => (
          <div key={item.q} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <button
              onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
              className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900"
            >
              <span>{item.q}</span>
              <ChevronDown className={`w-4 h-4 text-blue-600 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`} />
            </button>
            {openIdx === idx && (
              <div className="px-5 pb-4 text-sm text-slate-600 border-t border-slate-100 pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
