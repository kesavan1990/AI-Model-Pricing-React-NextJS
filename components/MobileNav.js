'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Calculator,
  Activity,
  Building2,
  Menu,
  X,
  DollarSign,
  GitCompare,
  Sparkles,
  TrendingUp,
  History,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';

function normalizePath(p) {
  if (!p || typeof p !== 'string') return '';
  return p.replace(/\/$/, '') || '/';
}

const basePath =
  typeof process !== 'undefined' && process.env.NEXT_PUBLIC_BASE_PATH
    ? process.env.NEXT_PUBLIC_BASE_PATH
    : '';

export function MobileNav({ onOpenHistory }) {
  const pathname = usePathname() || '';
  const router = useRouter();
  const pathNorm = normalizePath(pathname);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navigate = (href) => {
    setDrawerOpen(false);
    router.push(href);
  };

  const primaryTabs = [
    { href: '/dashboard/', label: 'Home', icon: LayoutDashboard },
    { href: '/calculator/', label: 'Calc', icon: Calculator },
    { href: '/benchmarks/', label: 'Bench', icon: Activity },
    { href: '/enterprise/', label: 'FinOps', icon: Building2 },
  ];

  const moreLinks = [
    { href: '/pricing/', label: 'Pricing Catalog', icon: DollarSign },
    { href: '/comparison/', label: 'Model Comparison', icon: GitCompare },
    { href: '/value-analysis/', label: 'Value Analysis', icon: TrendingUp },
    { href: '/recommend/', label: 'AI Recommender', icon: Sparkles },
    { href: '/feedback/', label: 'Feedback & Support', icon: MessageSquare },
    { href: '/privacy/', label: 'Privacy Policy', icon: ShieldCheck },
  ];

  return (
    <>
      {/* Slide-up More Sheet (Mobile only) */}
      {drawerOpen && (
        <div
          className="mobile-sheet-backdrop md:hidden"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="More navigation options"
        >
          <div
            className="mobile-sheet-panel bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                More Tools & Info
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 grid grid-cols-2 gap-2">
              {moreLinks.map(({ href, label, icon: Icon }) => {
                const active = pathNorm === normalizePath(href);
                return (
                  <button
                    key={href}
                    type="button"
                    onClick={() => navigate(href)}
                    className={`flex items-center space-x-2.5 p-3 rounded-xl text-xs font-semibold text-left border transition ${
                      active
                        ? 'bg-cyan-600 text-white border-cyan-600'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenHistory();
                }}
                className="flex items-center space-x-2.5 p-3 rounded-xl text-xs font-semibold text-left border bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800"
              >
                <History className="w-4 h-4 shrink-0" />
                <span className="truncate">Pricing History</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Tab Bar (Mobile only — hidden on md+ desktop screens) */}
      <nav
        className="mobile-bottom-nav md:hidden bg-white/95 dark:bg-slate-950/95 border-t border-slate-200 dark:border-slate-800"
        aria-label="Mobile navigation"
      >
        {primaryTabs.map(({ href, label, icon: Icon }) => {
          const active = pathNorm === normalizePath(href);
          return (
            <button
              key={href}
              type="button"
              onClick={() => navigate(href)}
              className={`mobile-nav-item ${
                active
                  ? 'text-cyan-600 dark:text-cyan-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400 font-medium'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          className={`mobile-nav-item ${
            drawerOpen
              ? 'text-cyan-600 dark:text-cyan-400 font-bold'
              : 'text-slate-600 dark:text-slate-400 font-medium'
          }`}
          aria-expanded={drawerOpen}
        >
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
}
