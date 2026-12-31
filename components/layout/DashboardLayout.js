'use client';

import { useState } from 'react';
import { Sidebar } from '../Sidebar';
import { MobileNav } from '../MobileNav';
import { Header } from '../Header';
import { Toast } from '../Toast';
import { Footer } from '../Footer';
import { HistoryModal } from '../HistoryModal';
import { DataLoadingSkeleton } from '../DataLoadingSkeleton';
import { usePricing } from '../../context/PricingContext';

export default function DashboardLayout({ children }) {
  const { toast, loading } = usePricing();
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <div className="dashboard-layout">
      <Header onOpenHistory={() => setHistoryOpen(true)} />
      <div className="dashboard-body">
        <Sidebar onOpenHistory={() => setHistoryOpen(true)} />
        <main className="dashboard-main">
          <Toast message={toast.msg} type={toast.type} show={toast.show} />
          {loading ? <DataLoadingSkeleton /> : children}
          <Footer />
        </main>
      </div>
      <MobileNav onOpenHistory={() => setHistoryOpen(true)} />
      {historyOpen && <HistoryModal open={historyOpen} onClose={() => setHistoryOpen(false)} />}
    </div>
  );
}
