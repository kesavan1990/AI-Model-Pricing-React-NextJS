'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { MessageSquare, Send, CheckCircle2, ShieldCheck, Mail } from 'lucide-react';

const FORMSUBMIT_ACTION = 'https://formsubmit.co/kesavan.tptc@gmail.com';
const LIVE_FEEDBACK_URL = 'https://kesavan1990.github.io/ai-model-pricing-finops/feedback/?sent=1';

export default function FeedbackPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Pricing Correction');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [nextUrl, setNextUrl] = useState(LIVE_FEEDBACK_URL);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('sent') === '1') {
      setSent(true);
    }
    if (window.location.origin && window.location.origin.startsWith('http')) {
      setNextUrl(`${window.location.origin}${window.location.pathname}?sent=1`);
    }
  }, []);

  const mailtoFallbackHref = `mailto:kesavan.tptc@gmail.com?subject=${encodeURIComponent(
    `[AI Model Pricing & FinOps] ${category}`
  )}&body=${encodeURIComponent(
    `Name: ${name || 'N/A'}\nReply Email: ${email || 'N/A'}\nCategory: ${category}\n\n${message}`
  )}`;

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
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

        <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 shadow-sm">
          {sent ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Thank you for your feedback!</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Your message has been submitted to the developer team. We review all pricing corrections, bug reports, and feature requests.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  if (typeof window !== 'undefined') {
                    window.history.replaceState(null, '', window.location.pathname);
                  }
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form
              action={FORMSUBMIT_ACTION}
              method="POST"
              onSubmit={() => setSubmitting(true)}
              className="space-y-4 text-xs"
            >
              {/* FormSubmit configuration (standard HTML POST avoids CORS blocks on Web & Android WebView) */}
              <input type="hidden" name="_subject" value={`[AI Model Pricing & FinOps] ${category}`} />
              <input type="hidden" name="_template" value="table" />
              <input type="hidden" name="_captcha" value="false" />
              <input type="hidden" name="_next" value={nextUrl} />
              <input type="text" name="_honey" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Your Name (optional)
                  </label>
                  <input
                    type="text"
                    name="name"
                    maxLength={80}
                    placeholder="e.g., Alex"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Reply Email (optional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    maxLength={120}
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Topic
                </label>
                <select
                  name="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold"
                >
                  <option value="Pricing Correction">Pricing Correction / Missing Model</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Bug Report">Bug Report (Web / Android)</option>
                  <option value="Privacy Inquiry">Privacy &amp; Data Inquiry</option>
                  <option value="General Feedback">General Feedback</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Message *
                </label>
                <textarea
                  name="message"
                  required
                  minLength={5}
                  rows={5}
                  maxLength={2000}
                  placeholder="Share details, model names, or suggestions..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs leading-relaxed"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center space-x-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Used only to respond to your inquiry.</span>
                  </span>
                  <a
                    href={mailtoFallbackHref}
                    className="inline-flex items-center space-x-1 text-cyan-600 dark:text-cyan-400 hover:underline font-medium"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Or send via Email app</span>
                  </a>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Sending...' : 'Submit Feedback'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
