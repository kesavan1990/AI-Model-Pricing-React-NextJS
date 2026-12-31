'use client';

import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  Printer,
  Download,
  Percent,
  Calendar,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { AIModel, ModelCostResult } from '../../src/types/pricing';
import { formatCurrency } from '../../src/lib/calculator';
import { CLOUD_LABELS, getEnterpriseMetadata } from '../../src/data/enterpriseMetadata';
import { useWorkload } from '../../context/WorkloadContext';
import { exportTextFile, exportPdfDoc } from '../../src/utils/mobileExport';
import { drawPdfBorderedTable } from '../../src/render.js';
import { Capacitor } from '@capacitor/core';

interface EnterpriseForecastReportProps {
  costResults: ModelCostResult[];
  filteredModels: AIModel[];
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeCsvCell(value: unknown): string {
  const s = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const EnterpriseForecastReport: React.FC<EnterpriseForecastReportProps> = ({
  costResults,
  filteredModels,
}) => {
  const { workload, updateWorkload, cloudFilter, complianceFilters } = useWorkload();
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [scenarioName, setScenarioName] = useState<string>('Enterprise Production AI Rollout');

  const growthRate = Math.min(50, Math.max(0, Number(workload.monthlyGrowthRatePct) || 0));
  const discountPct = Math.min(50, Math.max(0, Number(workload.enterpriseDiscountPct) || 0));

  const sortedResults = useMemo(() => {
    return [...costResults].sort((a, b) => a.totalMonthlyCost - b.totalMonthlyCost);
  }, [costResults]);

  const activeResult = useMemo(() => {
    if (selectedModelId) {
      const found = sortedResults.find((r) => r.model.id === selectedModelId);
      if (found) return found;
    }
    return sortedResults[0];
  }, [sortedResults, selectedModelId]);

  // 12-Month compounding schedule for active model
  const monthlySchedule = useMemo(() => {
    if (!activeResult) return [];
    const baseCost = activeResult.totalMonthlyCost;
    const baseSavings = activeResult.savingsFromEnterpriseDiscount || 0;
    const baseReqs = Number(workload.monthlyRequests) || 100000;
    const factor = 1 + growthRate / 100;

    return Array.from({ length: 12 }, (_, idx) => {
      const mult = Math.pow(factor, idx);
      return {
        month: idx + 1,
        label: `M${idx + 1}`,
        requests: Math.round(baseReqs * mult),
        cost: baseCost * mult,
        discountSaved: baseSavings * mult,
      };
    });
  }, [activeResult, growthRate, workload.monthlyRequests]);

  const annualTco = useMemo(
    () => monthlySchedule.reduce((sum, m) => sum + m.cost, 0),
    [monthlySchedule]
  );

  const annualDiscountSaved = useMemo(
    () => monthlySchedule.reduce((sum, m) => sum + m.discountSaved, 0),
    [monthlySchedule]
  );

  const month12Cost = monthlySchedule[11]?.cost || 0;
  const maxMonthCost = Math.max(...monthlySchedule.map((m) => m.cost), 1);

  // Top 5 compliant models 12-month comparison
  const top5Annual = useMemo(() => {
    const factor = 1 + growthRate / 100;
    const sumMult = Array.from({ length: 12 }, (_, i) => Math.pow(factor, i)).reduce((a, b) => a + b, 0);
    const m12Mult = Math.pow(factor, 11);

    return sortedResults.slice(0, 6).map((r) => ({
      result: r,
      meta: getEnterpriseMetadata(r.model),
      month1: r.totalMonthlyCost,
      month12: r.totalMonthlyCost * m12Mult,
      annualTco: r.totalMonthlyCost * sumMult,
      annualSaved: (r.savingsFromEnterpriseDiscount || 0) * sumMult,
    }));
  }, [sortedResults, growthRate]);

  const handleExportCSV = async () => {
    const header = [
      'Model',
      'Provider',
      'Cloud VPCs',
      'Month 1 Cost',
      'Month 12 Run-Rate',
      '12-Month Annual TCO',
      'Annual Enterprise Discount Saved',
    ];
    const rows = top5Annual.map((item) => [
      sanitizeCsvCell(item.result.model.name),
      sanitizeCsvCell(item.result.model.provider),
      sanitizeCsvCell(item.meta.clouds.map((c) => CLOUD_LABELS[c].short).join(' / ')),
      item.month1.toFixed(2),
      item.month12.toFixed(2),
      item.annualTco.toFixed(2),
      item.annualSaved.toFixed(2),
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    await exportTextFile(
      `enterprise-12m-forecast-${workload.currency.toLowerCase()}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
  };

  const handlePrintExecutiveReport = async () => {
    if (typeof window === 'undefined' || !activeResult) return;

    // On native Android/iOS (Capacitor), generate a real jsPDF document with wrapped bordered tables
    if (Capacitor.isNativePlatform()) {
      try {
        const { jsPDF } = await import('jspdf');
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text(doc.splitTextToSize(String(scenarioName || 'Executive AI FinOps Report'), 182), 12, 16);
        doc.setFont(undefined, 'normal');
        doc.setFontSize(9);
        const summaryLines = doc.splitTextToSize(
          `Target Model: ${activeResult.model.name} | Month 1: ${formatCurrency(activeResult.totalMonthlyCost, workload.currency)} | Month 12: ${formatCurrency(month12Cost, workload.currency)} | 12-Mo Annual TCO: ${formatCurrency(annualTco, workload.currency)}`,
          184
        );
        doc.text(summaryLines, 12, 24);
        const assumptionLines = doc.splitTextToSize(
          `Workload: ${Number(workload.monthlyRequests).toLocaleString()} reqs/mo | ${workload.inputTokensPerReq} in / ${workload.outputTokensPerReq} out | ${workload.cachedPercentage}% cached | Discount: ${discountPct}% | Growth: +${growthRate}% MoM`,
          184
        );
        doc.text(assumptionLines, 12, 34);

        const headers = ['Model', 'Provider', 'Clouds', 'Month 1', 'Month 12', '12-Mo TCO'];
        const pdfRows = top5Annual.map((item) => [
          item.result.model.name,
          item.result.model.provider.toUpperCase(),
          item.meta.clouds.map((c) => CLOUD_LABELS[c].short).join(', '),
          formatCurrency(item.month1, workload.currency),
          formatCurrency(item.month12, workload.currency),
          formatCurrency(item.annualTco, workload.currency),
        ]);
        drawPdfBorderedTable(doc, 46, headers, pdfRows, [46, 22, 38, 26, 26, 28]);
        await exportPdfDoc(doc, `executive-ai-finops-report-${new Date().toISOString().slice(0, 10)}.pdf`);
        return;
      } catch (err) {
        console.error('Native Executive PDF export failed:', err);
      }
    }
    const activeFlags = Object.entries(complianceFilters)
      .filter(([, v]) => v)
      .map(([k]) => k.toUpperCase())
      .join(', ') || 'None (All Models)';
    const dateStr = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const safeScenario = escapeHtml(scenarioName);
    const safeModelName = escapeHtml(activeResult.model.name);
    const safeCloud = escapeHtml(
      cloudFilter === 'all'
        ? 'All Approved Clouds'
        : CLOUD_LABELS[cloudFilter as keyof typeof CLOUD_LABELS]?.label || 'All Approved Clouds'
    );
    const safeFlags = escapeHtml(activeFlags);
    const safeCurrency = escapeHtml(workload.currency);

    const tableRowsHtml = top5Annual
      .map(
        (item) => `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-weight:600;">${escapeHtml(item.result.model.name)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-transform:uppercase;font-size:11px;">${escapeHtml(item.result.model.provider)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-size:11px;">${escapeHtml(item.meta.clouds.map((c) => CLOUD_LABELS[c].short).join(', '))}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;">${escapeHtml(formatCurrency(item.month1, workload.currency))}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;">${escapeHtml(formatCurrency(item.month12, workload.currency))}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;font-weight:700;">${escapeHtml(formatCurrency(item.annualTco, workload.currency))}</td>
        </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Executive AI FinOps Report — ${safeScenario}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; padding: 32px; max-width: 900px; margin: 0 auto; }
    .header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; }
    .badge { display:inline-block; background:#e0f2fe; color:#0369a1; padding:3px 8px; border-radius:6px; font-size:11px; font-weight:700; }
    .grid { display:grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
    .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; background: #f8fafc; }
    .card-label { font-size: 11px; color: #475569; text-transform: uppercase; font-weight: 600; }
    .card-val { font-size: 20px; font-weight: 800; margin-top: 4px; color: #0f172a; font-family: monospace; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th { text-align:left; background:#f1f5f9; padding:8px 10px; border-bottom:2px solid #cbd5e1; font-size:11px; text-transform:uppercase; color:#334155; }
    .meta-box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px; font-size:12px; line-height:1.7; margin-bottom:20px; }
    .footer { margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 12px; font-size: 11px; color: #64748b; display:flex; justify-content:space-between; }
    @media print { body { padding: 12px; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <span class="badge">EXECUTIVE AI FINOPS BUSINESS CASE</span>
      <h1 style="margin:8px 0 4px 0;font-size:22px;">${safeScenario}</h1>
      <div style="font-size:12px;color:#475569;">Prepared on ${escapeHtml(dateStr)} • Primary Target Model: <strong>${safeModelName}</strong></div>
    </div>
    <button class="no-print" onclick="window.print()" style="padding:8px 14px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-weight:600;cursor:pointer;">Print / Save as PDF</button>
  </div>

  <div class="meta-box">
    <strong>Workload Assumptions:</strong> ${escapeHtml(Number(workload.monthlyRequests).toLocaleString())} Month-1 Requests • ${escapeHtml(workload.inputTokensPerReq)} Input Tokens / ${escapeHtml(workload.outputTokensPerReq)} Output Tokens per Request • ${escapeHtml(workload.cachedPercentage)}% Prompt Cache Hit Rate • Batch API: ${workload.useBatchPricing ? 'Enabled' : 'Disabled'}<br/>
    <strong>Enterprise Governance:</strong> Cloud Filter: ${safeCloud} • Compliance Requirements: ${safeFlags} • Negotiated Enterprise Discount: ${escapeHtml(discountPct)}% • Traffic Growth: +${escapeHtml(growthRate)}% MoM
  </div>

  <div class="grid">
    <div class="card"><div class="card-label">Month 1 Spend</div><div class="card-val">${escapeHtml(formatCurrency(activeResult.totalMonthlyCost, workload.currency))}</div></div>
    <div class="card"><div class="card-label">Month 12 Run-Rate</div><div class="card-val">${escapeHtml(formatCurrency(month12Cost, workload.currency))}</div></div>
    <div class="card"><div class="card-label">12-Month Annual TCO</div><div class="card-val" style="color:#0284c7;">${escapeHtml(formatCurrency(annualTco, workload.currency))}</div></div>
    <div class="card"><div class="card-label">Annual Discount Saved</div><div class="card-val" style="color:#059669;">${escapeHtml(formatCurrency(annualDiscountSaved, workload.currency))}</div></div>
  </div>

  <h2 style="font-size:15px;margin-bottom:6px;">Top Compliant Model Alternatives (12-Month TCO Comparison)</h2>
  <table>
    <thead>
      <tr>
        <th>Model</th>
        <th>Provider</th>
        <th>Cloud VPCs</th>
        <th style="text-align:right;">Month 1</th>
        <th style="text-align:right;">Month 12</th>
        <th style="text-align:right;">12-Month TCO</th>
      </tr>
    </thead>
    <tbody>${tableRowsHtml}</tbody>
  </table>

  <div class="footer">
    <span>Generated by AI Model Pricing &amp; FinOps Calculator</span>
    <span>Currency: ${safeCurrency} • Compliant Models Evaluated: ${escapeHtml(filteredModels.length)}</span>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const blobUrl = URL.createObjectURL(blob);
    const win = window.open(blobUrl, '_blank', 'noopener,noreferrer');
    if (win) {
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } else {
      // Mobile WebView / Play Store fallback: download standalone HTML report directly
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `executive-ai-finops-report.html`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    }
  };

  if (!activeResult) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-sm text-slate-600 dark:text-slate-400">
        No models match the current Cloud VPC and Compliance filters. Adjust your governance filters above to generate a forecast.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls & Export Header */}
      <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              <span>12-Month Growth Forecast & Executive TCO Report</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Model compounding monthly traffic growth, apply negotiated enterprise discounts, and export a leadership-ready PDF business case.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handlePrintExecutiveReport}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Executive PDF / Print Report</span>
            </button>
          </div>
        </div>

        {/* Scenario, Model, Discount & Growth Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 flex items-center space-x-1">
              <Building2 className="w-3.5 h-3.5" />
              <span>Report / Initiative Name</span>
            </label>
            <input
              type="text"
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Primary Forecast Model
            </label>
            <select
              value={activeResult.model.id}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium"
            >
              {sortedResults.map((r) => (
                <option key={r.model.id} value={r.model.id}>
                  {r.model.name} ({formatCurrency(r.totalMonthlyCost, workload.currency)}/mo)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 flex items-center justify-between">
              <span className="inline-flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>MoM Traffic Growth</span>
              </span>
              <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">+{growthRate}% / mo</span>
            </label>
            <input
              type="range"
              min={0}
              max={40}
              step={1}
              value={growthRate}
              onChange={(e) => updateWorkload({ monthlyGrowthRatePct: Number(e.target.value) })}
              className="w-full accent-cyan-600 mt-2"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 flex items-center justify-between">
              <span className="inline-flex items-center space-x-1">
                <Percent className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Negotiated Enterprise Discount</span>
              </span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{discountPct}% off</span>
            </label>
            <input
              type="range"
              min={0}
              max={40}
              step={5}
              value={discountPct}
              onChange={(e) => updateWorkload({ enterpriseDiscountPct: Number(e.target.value) })}
              className="w-full accent-emerald-600 mt-2"
            />
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Month 1 Spend</div>
            <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {formatCurrency(activeResult.totalMonthlyCost, workload.currency)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">{Number(workload.monthlyRequests).toLocaleString()} reqs</div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Month 12 Run-Rate</div>
            <div className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
              {formatCurrency(month12Cost, workload.currency)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {(monthlySchedule[11]?.requests || 0).toLocaleString()} reqs/mo
            </div>
          </div>

          <div className="bg-cyan-50/70 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-900/60 rounded-xl p-3.5">
            <div className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 uppercase">12-Month Annual TCO</div>
            <div className="text-xl font-bold font-mono text-cyan-700 dark:text-cyan-300 mt-1">
              {formatCurrency(annualTco, workload.currency)}
            </div>
            <div className="text-[11px] text-cyan-700/80 dark:text-cyan-400/80 mt-0.5">
              Compounded at +{growthRate}% MoM
            </div>
          </div>

          <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 rounded-xl p-3.5">
            <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase">
              Annual Discount Saved
            </div>
            <div className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-1">
              {formatCurrency(annualDiscountSaved, workload.currency)}
            </div>
            <div className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">
              {discountPct > 0 ? `With ${discountPct}% EDP / MACC discount` : 'Slide discount to simulate EDP'}
            </div>
          </div>
        </div>
      </div>

      {/* 12-Month Compounding Bar Chart */}
      <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Monthly Spend Trajectory — {activeResult.model.name}
          </h3>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Hover any bar for monthly volume & spend
          </span>
        </div>

        <div className="grid grid-cols-12 gap-2 items-end h-48 pt-6">
          {monthlySchedule.map((item) => {
            const heightPct = Math.max(6, (item.cost / maxMonthCost) * 100);
            return (
              <div
                key={item.month}
                className="flex flex-col items-center justify-end h-full group"
                title={`Month ${item.month}: ${formatCurrency(item.cost, workload.currency)} (${item.requests.toLocaleString()} reqs)`}
              >
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mb-1 opacity-0 group-hover:opacity-100 transition truncate max-w-full">
                  {formatCurrency(item.cost, workload.currency)}
                </span>
                <div
                  style={{ height: `${heightPct}%` }}
                  className="w-full rounded-t-lg bg-gradient-to-t from-cyan-600 to-sky-400 dark:from-cyan-500 dark:to-sky-300 group-hover:from-emerald-600 group-hover:to-emerald-400 transition-all"
                />
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mt-1.5">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Compliant Models Annual Comparison Table */}
      <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Top Compliant Models — 12-Month TCO Comparison</span>
          </h3>
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-3">Model</th>
              <th className="py-2.5 px-3">Cloud VPC Availability</th>
              <th className="py-2.5 px-3">Compliance</th>
              <th className="py-2.5 px-3 text-right">Month 1</th>
              <th className="py-2.5 px-3 text-right">Month 12</th>
              <th className="py-2.5 px-3 text-right">12-Month TCO</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {top5Annual.map(({ result, meta, month1, month12, annualTco: tco }) => (
              <tr
                key={result.model.id}
                onClick={() => setSelectedModelId(result.model.id)}
                className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition ${
                  result.model.id === activeResult.model.id ? 'bg-cyan-50/50 dark:bg-cyan-950/20' : ''
                }`}
              >
                <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                  {result.model.name}
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex flex-wrap gap-1">
                    {meta.clouds.map((c) => (
                      <span
                        key={c}
                        className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${CLOUD_LABELS[c].colorClass}`}
                      >
                        {CLOUD_LABELS[c].short}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-2.5 px-3 text-[10px] text-slate-600 dark:text-slate-400">
                  {[
                    meta.compliance.soc2 && 'SOC2',
                    meta.compliance.hipaa && 'HIPAA',
                    meta.compliance.zdr && 'ZDR',
                    meta.compliance.euResidency && 'EU',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                  {formatCurrency(month1, workload.currency)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                  {formatCurrency(month12, workload.currency)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-cyan-700 dark:text-cyan-400">
                  {formatCurrency(tco, workload.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
