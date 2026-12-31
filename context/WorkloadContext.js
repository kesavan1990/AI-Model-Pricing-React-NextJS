'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'ai_pricing_global_workload_v1';
const ALLOWED_CURRENCIES = new Set(['USD', 'EUR', 'GBP', 'INR', 'JPY']);
const ALLOWED_CLOUDS = new Set(['all', 'aws-bedrock', 'azure-foundry', 'google-vertex', 'direct']);

export const DEFAULT_WORKLOAD = {
  inputTokensPerReq: 1000,
  outputTokensPerReq: 500,
  cachedPercentage: 30,
  monthlyRequests: 100000,
  useBatchPricing: false,
  currency: 'USD',
  enterpriseDiscountPct: 0,
  monthlyGrowthRatePct: 10,
};

export const DEFAULT_COMPLIANCE_FILTERS = {
  soc2: false,
  hipaa: false,
  zdr: false,
  euResidency: false,
};

export const WORKLOAD_PRESETS = {
  default: {
    label: 'Standard',
    inputTokensPerReq: 1000,
    outputTokensPerReq: 500,
    cachedPercentage: 30,
    monthlyRequests: 100000,
    useBatchPricing: false,
  },
  support: {
    label: 'Support Bot',
    inputTokensPerReq: 800,
    outputTokensPerReq: 300,
    cachedPercentage: 20,
    monthlyRequests: 250000,
    useBatchPricing: false,
  },
  rag: {
    label: 'RAG Pipeline',
    inputTokensPerReq: 12000,
    outputTokensPerReq: 600,
    cachedPercentage: 70,
    monthlyRequests: 50000,
    useBatchPricing: false,
  },
  copilot: {
    label: 'Code Copilot',
    inputTokensPerReq: 4000,
    outputTokensPerReq: 1200,
    cachedPercentage: 40,
    monthlyRequests: 150000,
    useBatchPricing: false,
  },
  batch: {
    label: 'Batch Docs',
    inputTokensPerReq: 25000,
    outputTokensPerReq: 2000,
    cachedPercentage: 10,
    monthlyRequests: 20000,
    useBatchPricing: true,
  },
};

const WorkloadContext = createContext(null);

export function useWorkload() {
  const ctx = useContext(WorkloadContext);
  if (!ctx) {
    return {
      workload: DEFAULT_WORKLOAD,
      setWorkload: () => {},
      updateWorkload: () => {},
      applyPreset: () => {},
      cloudFilter: 'all',
      setCloudFilter: () => {},
      complianceFilters: DEFAULT_COMPLIANCE_FILTERS,
      toggleComplianceFilter: () => {},
      resetEnterpriseFilters: () => {},
      activePreset: 'default',
    };
  }
  return ctx;
}

export function WorkloadProvider({ children }) {
  const [workload, setWorkloadState] = useState(DEFAULT_WORKLOAD);
  const [cloudFilter, setCloudFilter] = useState('all');
  const [complianceFilters, setComplianceFilters] = useState(DEFAULT_COMPLIANCE_FILTERS);
  const [activePreset, setActivePreset] = useState('default');
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage + URL query parameters on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let nextWorkload = { ...DEFAULT_WORKLOAD };
    let nextCloud = 'all';
    let nextCompliance = { ...DEFAULT_COMPLIANCE_FILTERS };

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.workload) {
          nextWorkload = {
            ...nextWorkload,
            ...parsed.workload,
            currency: ALLOWED_CURRENCIES.has(parsed.workload.currency) ? parsed.workload.currency : nextWorkload.currency,
          };
        }
        if (parsed.cloudFilter && ALLOWED_CLOUDS.has(parsed.cloudFilter)) nextCloud = parsed.cloudFilter;
        if (parsed.complianceFilters) nextCompliance = { ...nextCompliance, ...parsed.complianceFilters };
      }
    } catch (_) {}

    try {
      const params = new URLSearchParams(window.location.search);
      if (params.has('in')) nextWorkload.inputTokensPerReq = Math.max(10, Number(params.get('in')) || nextWorkload.inputTokensPerReq);
      if (params.has('out')) nextWorkload.outputTokensPerReq = Math.max(10, Number(params.get('out')) || nextWorkload.outputTokensPerReq);
      if (params.has('cache')) nextWorkload.cachedPercentage = Math.min(95, Math.max(0, Number(params.get('cache')) || 0));
      if (params.has('req')) nextWorkload.monthlyRequests = Math.max(100, Number(params.get('req')) || nextWorkload.monthlyRequests);
      if (params.has('batch')) nextWorkload.useBatchPricing = params.get('batch') === '1' || params.get('batch') === 'true';
      if (params.has('cur')) {
        const cur = String(params.get('cur')).toUpperCase();
        if (ALLOWED_CURRENCIES.has(cur)) nextWorkload.currency = cur;
      }
      if (params.has('disc')) nextWorkload.enterpriseDiscountPct = Math.min(50, Math.max(0, Number(params.get('disc')) || 0));
      if (params.has('growth')) nextWorkload.monthlyGrowthRatePct = Math.min(50, Math.max(0, Number(params.get('growth')) || 0));
      if (params.has('cloud')) {
        const cloud = String(params.get('cloud'));
        if (ALLOWED_CLOUDS.has(cloud)) nextCloud = cloud;
      }
    } catch (_) {}

    setWorkloadState(nextWorkload);
    setCloudFilter(nextCloud);
    setComplianceFilters(nextCompliance);
    setHydrated(true);
  }, []);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ workload, cloudFilter, complianceFilters })
      );
    } catch (_) {}
  }, [workload, cloudFilter, complianceFilters, hydrated]);

  const setWorkload = useCallback((updater) => {
    setActivePreset('custom');
    setWorkloadState((prev) => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }));
  }, []);

  const updateWorkload = useCallback((patch) => {
    setActivePreset('custom');
    setWorkloadState((prev) => ({ ...prev, ...patch }));
  }, []);

  const applyPreset = useCallback((presetKey) => {
    const preset = WORKLOAD_PRESETS[presetKey] || WORKLOAD_PRESETS.default;
    setActivePreset(presetKey);
    setWorkloadState((prev) => ({
      ...prev,
      inputTokensPerReq: preset.inputTokensPerReq,
      outputTokensPerReq: preset.outputTokensPerReq,
      cachedPercentage: preset.cachedPercentage,
      monthlyRequests: preset.monthlyRequests,
      useBatchPricing: preset.useBatchPricing,
    }));
  }, []);

  const toggleComplianceFilter = useCallback((key) => {
    setComplianceFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const resetEnterpriseFilters = useCallback(() => {
    setCloudFilter('all');
    setComplianceFilters(DEFAULT_COMPLIANCE_FILTERS);
  }, []);

  const copyShareableLink = useCallback(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams();
    params.set('in', String(workload.inputTokensPerReq));
    params.set('out', String(workload.outputTokensPerReq));
    params.set('cache', String(workload.cachedPercentage));
    params.set('req', String(workload.monthlyRequests));
    if (workload.useBatchPricing) params.set('batch', '1');
    params.set('cur', workload.currency);
    if (workload.enterpriseDiscountPct > 0) params.set('disc', String(workload.enterpriseDiscountPct));
    if (workload.monthlyGrowthRatePct !== 10) params.set('growth', String(workload.monthlyGrowthRatePct));
    if (cloudFilter !== 'all') params.set('cloud', cloudFilter);
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    return url;
  }, [workload, cloudFilter]);

  return (
    <WorkloadContext.Provider
      value={{
        workload,
        setWorkload,
        updateWorkload,
        applyPreset,
        activePreset,
        cloudFilter,
        setCloudFilter,
        complianceFilters,
        toggleComplianceFilter,
        resetEnterpriseFilters,
        copyShareableLink,
      }}
    >
      {children}
    </WorkloadContext.Provider>
  );
}
