'use client';

import React, { useState } from 'react';
import {
  Cloud,
  ShieldCheck,
  Percent,
  Sliders,
  Share2,
  Check,
  RotateCcw,
} from 'lucide-react';
import { useWorkload, WORKLOAD_PRESETS } from '../../context/WorkloadContext';
import { CLOUD_LABELS, COMPLIANCE_LABELS } from '../../src/data/enterpriseMetadata';
import { CloudPlatform, ComplianceFlags } from '../../src/types/pricing';

interface EnterpriseFilterBarProps {
  totalModelsCount: number;
  filteredModelsCount: number;
  compact?: boolean;
}

export const EnterpriseFilterBar: React.FC<EnterpriseFilterBarProps> = ({
  totalModelsCount,
  filteredModelsCount,
  compact = false,
}) => {
  const {
    workload,
    updateWorkload,
    applyPreset,
    activePreset,
    cloudFilter,
    setCloudFilter,
    complianceFilters,
    toggleComplianceFilter,
    resetEnterpriseFilters,
    copyShareableLink,
  } = useWorkload();

  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    copyShareableLink();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasActiveGovernance =
    cloudFilter !== 'all' ||
    Object.values(complianceFilters).some(Boolean) ||
    (workload.enterpriseDiscountPct || 0) > 0;

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4 transition-colors">
      {/* Row 1: Synced Global Workload Baseline + Presets + Share */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-start sm:items-center space-x-2.5 text-xs">
          <Sliders className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5 sm:mt-0" />
          <div>
            <span className="font-bold text-slate-900 dark:text-slate-100">Synced Workload: </span>
            <span className="text-slate-600 dark:text-slate-400 font-mono">
              {Number(workload.monthlyRequests).toLocaleString()} reqs/mo • {workload.inputTokensPerReq} in /{' '}
              {workload.outputTokensPerReq} out • {workload.cachedPercentage}% cached
              {workload.useBatchPricing ? ' • Batch' : ''}
              {workload.enterpriseDiscountPct > 0 ? ` • ${workload.enterpriseDiscountPct}% Ent. Discount` : ''}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-semibold text-[11px] mr-1">Presets:</span>
          {Object.entries(WORKLOAD_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className={`px-2.5 py-1 rounded-lg transition text-[11px] font-medium border ${
                activePreset === key
                  ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {preset.label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleShare}
            className="ml-1 inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-[11px] font-medium transition"
            title="Copy shareable URL with current workload & filters"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? 'Link Copied' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Row 2: Quick Workload Sliders (if not compact) */}
      {!compact && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pb-3 border-b border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Monthly Requests
            </label>
            <input
              type="number"
              min={100}
              step={10000}
              value={workload.monthlyRequests}
              onChange={(e) => updateWorkload({ monthlyRequests: Math.max(100, Number(e.target.value) || 0) })}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Input Tokens / Req
            </label>
            <input
              type="number"
              min={10}
              step={100}
              value={workload.inputTokensPerReq}
              onChange={(e) => updateWorkload({ inputTokensPerReq: Math.max(10, Number(e.target.value) || 0) })}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Output Tokens / Req
            </label>
            <input
              type="number"
              min={10}
              step={100}
              value={workload.outputTokensPerReq}
              onChange={(e) => updateWorkload({ outputTokensPerReq: Math.max(10, Number(e.target.value) || 0) })}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Cached Input: <span className="font-mono text-cyan-600 dark:text-cyan-400">{workload.cachedPercentage}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={95}
              step={5}
              value={workload.cachedPercentage}
              onChange={(e) => updateWorkload({ cachedPercentage: Number(e.target.value) })}
              className="w-full accent-cyan-600 mt-1"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 flex items-center space-x-1">
              <Percent className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>
                Ent. Discount:{' '}
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {workload.enterpriseDiscountPct || 0}%
                </span>
              </span>
            </label>
            <input
              type="range"
              min={0}
              max={40}
              step={5}
              value={workload.enterpriseDiscountPct || 0}
              onChange={(e) => updateWorkload({ enterpriseDiscountPct: Number(e.target.value) })}
              className="w-full accent-emerald-600 mt-1"
            />
          </div>

          <div className="flex flex-col justify-between">
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Currency & Batch
            </label>
            <div className="flex items-center space-x-1.5">
              <select
                value={workload.currency}
                onChange={(e) => updateWorkload({ currency: e.target.value })}
                className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
              <button
                type="button"
                onClick={() => updateWorkload({ useBatchPricing: !workload.useBatchPricing })}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                  workload.useBatchPricing
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Batch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Row 3: Cloud Availability & Compliance Governance Filters */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Cloud Marketplace Filter */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-slate-700 dark:text-slate-300 mr-1">
            <Cloud className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>Cloud VPC:</span>
          </span>
          <button
            type="button"
            onClick={() => setCloudFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
              cloudFilter === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All Clouds
          </button>
          {(['aws-bedrock', 'azure-foundry', 'google-vertex', 'direct'] as CloudPlatform[]).map((cloudKey) => {
            const info = CLOUD_LABELS[cloudKey];
            const active = cloudFilter === cloudKey;
            return (
              <button
                key={cloudKey}
                type="button"
                onClick={() => setCloudFilter(cloudKey)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                  active
                    ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {info.short}
              </button>
            );
          })}
        </div>

        {/* Compliance Filters */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-slate-700 dark:text-slate-300 mr-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Compliance:</span>
          </span>
          {(Object.keys(COMPLIANCE_LABELS) as Array<keyof ComplianceFlags>).map((flag) => {
            const active = Boolean(complianceFilters[flag]);
            return (
              <button
                key={flag}
                type="button"
                onClick={() => toggleComplianceFilter(flag)}
                title={COMPLIANCE_LABELS[flag].description}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {COMPLIANCE_LABELS[flag].label}
              </button>
            );
          })}

          <span className="ml-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            ({filteredModelsCount}/{totalModelsCount} models)
          </span>

          {hasActiveGovernance && (
            <button
              type="button"
              onClick={() => {
                resetEnterpriseFilters();
                updateWorkload({ enterpriseDiscountPct: 0 });
              }}
              className="inline-flex items-center space-x-1 px-2 py-1 rounded-lg text-[11px] text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition"
              title="Reset cloud, compliance, and discount filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
