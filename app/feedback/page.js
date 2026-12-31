'use client';

import DashboardLayout from '../../components/layout/DashboardLayout';
import { MessageSquare, ExternalLink, ShieldCheck } from 'lucide-react';

const GOOGLE_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSd6N4M1grfZb821FpeFcM7_wcfagnkEoU1CiO2kEa8duesYlg/viewform';
const GOOGLE_FORM_EMBED_URL = `${GOOGLE_FORM_URL}?embedded=true`;

export default function FeedbackPage() {
  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <span className="p-2 bg-cyan-500/10 dark:bg-cyan-500/20 rounded-xl text-cyan-600 dark:text-cyan-400">
              <MessageSquare className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white" style={{ color: 'var(--theme-text)' }}>
                Feedback &amp; Support
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Report pricing updates, request new models, share bugs, or submit privacy inquiries.
              </p>
            </div>
          </div>

          <a
            href={GOOGLE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start sm:self-auto inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Full Form</span>
          </a>
        </div>

        {/* Embedded Google Form inside a crisp light container so Google Forms text is always legible */}
        <div className="bg-white border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm">
          <iframe
            src={GOOGLE_FORM_EMBED_URL}
            title="Feedback & Support Form"
            className="w-full border-0"
            style={{ minHeight: '720px' }}
            loading="lazy"
          >
            Loading feedback form…
          </iframe>
        </div>

        <div className="flex items-center space-x-2 text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>Responses are submitted securely via Google Forms and used solely to improve the app or respond to your inquiry.</span>
        </div>
      </div>
    </DashboardLayout>
  );
}
