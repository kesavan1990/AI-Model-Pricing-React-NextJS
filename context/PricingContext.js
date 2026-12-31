'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import * as api from '../src/api.js';
import * as pricingApi from '../src/api/pricingService.js';
import * as pricing from '../src/pricingService.js';
import { mergeTiersIntoPayload } from '../src/data/pricingTiersOverlay.js';
import { applyOfficialOverlays, processPayload } from '../lib/dataPipeline.js';
import { getCachedPricing, setCachedPricing } from '../src/utils/cacheManager.js';

const PricingContext = createContext(null);

export function usePricing() {
  const ctx = useContext(PricingContext);
  if (!ctx) throw new Error('usePricing must be used within PricingProvider');
  return ctx;
}

const initialData = {
  gemini: [],
  openai: [],
  anthropic: [],
  mistral: [],
};

export function PricingProvider({ children }) {
  const [data, setDataState] = useState(() => {
    // Instant first paint: seed from embedded defaults immediately so there is no blocking skeleton
    const fallback = {
      gemini: pricing.DEFAULT_PRICING.gemini.slice(),
      openai: pricing.DEFAULT_PRICING.openai.slice(),
      anthropic: (pricing.DEFAULT_PRICING.anthropic || []).slice(),
      mistral: (pricing.DEFAULT_PRICING.mistral || []).slice(),
    };
    const merged = applyOfficialOverlays(fallback);
    mergeTiersIntoPayload(merged);
    const processed = processPayload(merged);
    return {
      gemini: processed.gemini || [],
      openai: processed.openai || [],
      anthropic: processed.anthropic || [],
      mistral: processed.mistral || [],
    };
  });
  const [benchmarksData, setBenchmarksData] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('—');
  const [benchmarksLastUpdated, setBenchmarksLastUpdated] = useState('—');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ msg: '', type: 'success', show: false });
  const [comparisonProviderFilter, setComparisonProviderFilter] = useState('all');
  const [comparisonSortBy, setComparisonSortBy] = useState('default');
  const [valueChartProviderFilter, setValueChartProviderFilter] = useState('all');
  const [valueChartMetric, setValueChartMetric] = useState('arena');
  const [modelTypeFilter, setModelTypeFilter] = useState('chat');
  const [calcLastResult, setCalcLastResult] = useState(null);
  const [calcSub, setCalcSub] = useState('pricing');

  const setData = useCallback((raw) => {
    const processed = processPayload(raw);
    setDataState({
      gemini: processed.gemini || [],
      openai: processed.openai || [],
      anthropic: processed.anthropic || [],
      mistral: processed.mistral || [],
    });
  }, []);

  const applyDefaultFallback = useCallback(() => {
    const fallback = {
      gemini: pricing.DEFAULT_PRICING.gemini.slice(),
      openai: pricing.DEFAULT_PRICING.openai.slice(),
      anthropic: (pricing.DEFAULT_PRICING.anthropic || []).slice(),
      mistral: (pricing.DEFAULT_PRICING.mistral || []).slice(),
    };
    let merged = applyOfficialOverlays(fallback);
    mergeTiersIntoPayload(merged);
    setData(merged);
    setBenchmarksData(null);
    setLastUpdated('embedded default');
    setBenchmarksLastUpdated('—');
    setToast({ msg: 'Using embedded default pricing.', type: 'success', show: true });
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 3500);
  }, [setData]);

  const LOAD_TIMEOUT_MS = 12000;

  const loadPricing = useCallback(async () => {
    // Stale-while-revalidate: never block initial UI with full-page skeleton
    const cached = getCachedPricing();
    if (cached && cached.gemini?.length) {
      const mergedCached = applyOfficialOverlays(cached);
      mergeTiersIntoPayload(mergedCached);
      setData(mergedCached);
    }
    try {
      const [result, benchPayload] = await Promise.all([
        pricing.loadPricingFromApi(pricingApi.fetchPricingData),
        api.getBenchmarks(),
      ]);
      let merged = applyOfficialOverlays(result);
      mergeTiersIntoPayload(merged);
      setData(merged);
      setBenchmarksData(benchPayload?.benchmarks ?? null);
      const now = new Date().toISOString();
      setLastUpdated(now);
      setBenchmarksLastUpdated(benchPayload?.updated != null ? String(benchPayload.updated) : now);

      // Defer heavy 1.86MB pricing-history.json sync to idle time (max once per calendar day)
      if (typeof window !== 'undefined' && merged?.gemini?.length) {
        const todayTag = now.slice(0, 10);
        const alreadySynced = (() => {
          try { return window.localStorage.getItem('ai_pricing_history_synced_day') === todayTag; } catch (_) { return false; }
        })();
        if (!alreadySynced) {
          const runSync = async () => {
            try {
              await pricing.syncHistoryAfterPricingLoad(merged);
              window.localStorage.setItem('ai_pricing_history_synced_day', todayTag);
            } catch (_) {}
          };
          if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(() => { runSync(); }, { timeout: 5000 });
          } else {
            setTimeout(runSync, 3500);
          }
        }
      }
    } catch (err) {
      console.error('loadPricing failed:', err);
      applyDefaultFallback();
    } finally {
      setLoading(false);
    }
  }, [setData, applyDefaultFallback]);

  useEffect(() => {
    loadPricing();
  }, [loadPricing]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [result, benchPayload] = await Promise.all([
        pricing.loadPricingFromApi(pricingApi.fetchPricingData),
        api.getBenchmarks(),
      ]);
      let merged = applyOfficialOverlays(result);
      mergeTiersIntoPayload(merged);
      setData(merged);
      setBenchmarksData(benchPayload?.benchmarks ?? null);
      const now = new Date().toISOString();
      setLastUpdated(now);
      setBenchmarksLastUpdated(benchPayload?.updated != null ? String(benchPayload.updated) : now);
      setToast({ msg: 'Pricing updated.', type: 'success', show: true });
      const hideToast = () => setToast((t) => ({ ...t, show: false }));
      setTimeout(hideToast, 3500);
      if (typeof window !== 'undefined' && merged?.gemini?.length) {
        try {
          const { appendedDaily } = await pricing.syncHistoryAfterPricingLoad(merged);
          if (appendedDaily) {
            setToast({ msg: 'Daily snapshot saved to History.', type: 'success', show: true });
            setTimeout(hideToast, 3500);
          }
        } catch (_) {}
      }
    } catch (err) {
      setToast({ msg: 'Refresh failed. Kept current pricing.', type: 'error', show: true });
      setTimeout(() => setToast((t) => ({ ...t, show: false })), 3500);
    } finally {
      setLoading(false);
    }
  }, [setData]);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type, show: true });
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 4000);
  }, []);

  const value = {
    data,
    getData: () => data,
    benchmarksData,
    getBenchmarksData: () => benchmarksData,
    lastUpdated,
    benchmarksLastUpdated,
    setLastUpdated,
    setBenchmarksLastUpdated,
    loading,
    setData,
    loadPricing,
    refresh,
    toast,
    showToast,
    comparisonProviderFilter,
    setComparisonProviderFilter,
    comparisonSortBy,
    setComparisonSortBy,
    valueChartProviderFilter,
    setValueChartProviderFilter,
    valueChartMetric,
    setValueChartMetric,
    modelTypeFilter,
    setModelTypeFilter,
    calcLastResult,
    setCalcLastResult,
    calcSub,
    setCalcSub,
    pricing,
    getCachedPricing,
    setCachedPricing,
  };

  return <PricingContext.Provider value={value}>{children}</PricingContext.Provider>;
}
