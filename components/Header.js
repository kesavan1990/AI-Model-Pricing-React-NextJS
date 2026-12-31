'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePricing } from '../context/PricingContext';
import { useTheme } from '../context/ThemeContext';

const basePath =
  typeof process !== 'undefined' && process.env.NEXT_PUBLIC_BASE_PATH
    ? process.env.NEXT_PUBLIC_BASE_PATH
    : '';

export function Header({ onOpenHistory }) {
  const router = useRouter();
  const { refresh, loading } = usePricing();
  const { theme, setTheme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const handleGoHome = (e) => {
    e.preventDefault();
    if (basePath) {
      window.location.href = basePath + '/dashboard/';
    } else {
      router.push('/dashboard/');
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <header className="dashboard-header">
      <h1 className="dashboard-title">
        <Link href="/dashboard/" prefetch={false} onClick={handleGoHome} className="header-home-link" title="Go to dashboard">
          🤖
        </Link>{' '}
        <span onClick={handleGoHome} className="cursor-pointer">AI Model Pricing Intelligence Dashboard</span>
      </h1>
      <div className="header-actions">
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title="Toggle dark/light mode"
          aria-label="Toggle dark/light mode"
        >
          <span>{theme === 'light' ? '🌙' : '☀️'}</span>
        </button>
        <button
          type="button"
          className="refresh-btn"
          onClick={handleRefresh}
          disabled={loading || refreshing}
          title="Fetch latest pricing"
        >
          <span className={'refresh-icon' + (refreshing ? ' spinning' : '')}>🔄</span>
          <span>Refresh</span>
        </button>
        <button
          type="button"
          className="history-btn"
          onClick={() => onOpenHistory()}
          title="View pricing history"
        >
          📜 History
        </button>
      </div>
    </header>
  );
}
