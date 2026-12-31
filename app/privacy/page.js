'use client';

import Link from 'next/link';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { ShieldCheck } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">
        <div className="flex items-center space-x-2.5">
          <span className="p-2 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white" style={{ color: 'var(--theme-text)' }}>
              Privacy Policy & Disclaimer
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Effective Date: December 2026 • AI Model Pricing & FinOps Calculator
            </p>
          </div>
        </div>

        <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Data Collection & Privacy</h2>
            <p>
              <strong>AI Model Pricing & FinOps Calculator</strong> does <strong>not</strong> collect, store, sell, or transmit any personally identifiable information (PII), financial account credentials, API keys, or prompt contents to external servers.
            </p>
            <p>
              All workload calculations, token estimates, enterprise discount settings, and theme preferences are computed locally on your device and saved solely in your browser or app&apos;s local storage (<code>localStorage</code>) for convenience.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Network Requests</h2>
            <p>
              The app fetches public, non-personal JSON pricing and benchmark reference files (<code>pricing.json</code> and <code>benchmarks.json</code>) to keep model pricing up to date. When offline, the app falls back to bundled/cached reference data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Independent Tool & Trademark Notice</h2>
            <p>
              This application is an independent reference and FinOps estimation tool. It is <strong>not affiliated with, endorsed by, or sponsored by</strong> OpenAI, Anthropic, Google, Mistral, Meta, DeepSeek, Amazon Web Services, Microsoft Azure, or any other AI or cloud provider mentioned in the catalog. All product names and trademarks belong to their respective owners.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">4. Pricing Accuracy</h2>
            <p>
              Pricing rates and benchmark scores are provided for estimation and planning purposes only. Always verify current list rates and enterprise contract terms on the official provider pricing pages before making procurement commitments.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">5. Contact &amp; Feedback</h2>
            <p>
              For privacy questions, data inquiries, or pricing corrections, please submit a message through our{' '}
              <Link
                href="/feedback/"
                prefetch={false}
                className="text-cyan-600 dark:text-cyan-400 underline font-semibold"
              >
                Feedback &amp; Support Form
              </Link>
              , or reach out via the Developer Contact email listed on our Google Play Store app page.
            </p>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
