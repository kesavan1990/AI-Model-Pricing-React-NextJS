'use client';

import { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { MessageSquare, Send, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

const FEEDBACK_ENDPOINT = 'https://formsubmit.co/ajax/kesavan.tptc@gmail.com';

export default function FeedbackPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Pricing Correction');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (honeypot) return; // Bot trap
    if (!message.trim() || message.trim().length < 5) {
      setStatus('error');
      setErrorMsg('Please enter a message (at least 5 characters).');
      return;
    }

    setStatus('submitting');
    setErrorMsg('');

    try {
      const res = await fetch(FEEDBACK_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim() || 'Anonymous User',
          email: email.trim() || 'not-provided@user.local',
          category,
          message: message.trim(),
          _subject: `[AI Model Pricing & FinOps] ${category}`,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }

      setStatus('success');
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      console.error('Feedback submit failed:', err);
      setStatus('error');
      setErrorMsg('Could not send right now (check internet connection). You can retry or send via your email app below.');
    }
  };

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
          {status === 'success' ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Thank you for your feedback!</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Your message has been sent directly to the developer team. We review all pricing corrections, bug reports, and feature requests.
              </p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="mt-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Honeypot anti-spam field */}
              <input
                type="text"
                name="_honey"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Your Name (optional)
                  </label>
                  <input
                    type="text"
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
                  required
                  rows={5}
                  maxLength={2000}
                  placeholder="Share details, model names, or suggestions..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs leading-relaxed"
                />
              </div>

              {status === 'error' && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 flex items-start gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p>{errorMsg}</p>
                    <a
                      href={mailtoFallbackHref}
                      className="inline-block underline font-semibold"
                    >
                      Open in Email App instead
                    </a>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <span className="inline-flex items-center space-x-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Used only to respond to your inquiry.</span>
                </span>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{status === 'submitting' ? 'Sending...' : 'Submit Feedback'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
