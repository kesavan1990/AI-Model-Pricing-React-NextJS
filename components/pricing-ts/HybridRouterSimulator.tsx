'use client';

import React, { useMemo, useState } from 'react';
import { GitBranch, ArrowRight, Sparkles, TrendingDown } from 'lucide-react';
import { AIModel } from '../../src/types/pricing';
import { calculateModelCosts, formatCurrency } from '../../src/lib/calculator';
import { useWorkload } from '../../context/WorkloadContext';

interface HybridRouterSimulatorProps {
  models: AIModel[];
}

export const HybridRouterSimulator: React.FC<HybridRouterSimulatorProps> = ({ models }) => {
  const { workload } = useWorkload();

  const defaultFast = useMemo(
    () =>
      models.find((m) => m.id === 'gemini-2-0-flash')?.id ||
      models.find((m) => m.category === 'fast')?.id ||
      models[0]?.id ||
      '',
    [models]
  );

  const defaultFlagship = useMemo(
    () =>
      models.find((m) => m.id === 'claude-3-7-sonnet')?.id ||
      models.find((m) => m.id === 'gpt-4o')?.id ||
      models.find((m) => m.category === 'flagship')?.id ||
      models[models.length - 1]?.id ||
      '',
    [models]
  );

  const [fastModelId, setFastModelId] = useState<string>(defaultFast);
  const [flagshipModelId, setFlagshipModelId] = useState<string>(defaultFlagship);
  const [fastTrafficPct, setFastTrafficPct] = useState<number>(80);
  const [routerOverheadTokens, setRouterOverheadTokens] = useState<number>(150);

  const fastModel = models.find((m) => m.id === fastModelId) || models[0];
  const flagshipModel = models.find((m) => m.id === flagshipModelId) || models[models.length - 1];

  const calculations = useMemo(() => {
    if (!fastModel || !flagshipModel) return null;
    const totalReqs = Number(workload.monthlyRequests) || 100000;
    const fastReqs = Math.round(totalReqs * (fastTrafficPct / 100));
    const flagshipReqs = totalReqs - fastReqs;

    const allFlagshipRes = calculateModelCosts(flagshipModel, {
      ...workload,
      monthlyRequests: totalReqs,
    });

    const fastTierRes = calculateModelCosts(fastModel, {
      ...workload,
      monthlyRequests: fastReqs,
    });

    const flagshipTierRes = calculateModelCosts(flagshipModel, {
      ...workload,
      monthlyRequests: flagshipReqs,
    });

    // Lightweight classifier / router overhead billed at fast model input rate
    const routerRes = calculateModelCosts(fastModel, {
      ...workload,
      inputTokensPerReq: routerOverheadTokens,
      outputTokensPerReq: 10,
      cachedPercentage: 0,
      monthlyRequests: totalReqs,
    });

    const hybridMonthly =
      fastTierRes.totalMonthlyCost + flagshipTierRes.totalMonthlyCost + routerRes.totalMonthlyCost;
    const baselineMonthly = allFlagshipRes.totalMonthlyCost;
    const monthlySavings = Math.max(0, baselineMonthly - hybridMonthly);
    const savingsPct = baselineMonthly > 0 ? (monthlySavings / baselineMonthly) * 100 : 0;

    return {
      fastReqs,
      flagshipReqs,
      baselineMonthly,
      hybridMonthly,
      fastCost: fastTierRes.totalMonthlyCost,
      flagshipCost: flagshipTierRes.totalMonthlyCost,
      routerCost: routerRes.totalMonthlyCost,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      savingsPct,
    };
  }, [fastModel, flagshipModel, workload, fastTrafficPct, routerOverheadTokens]);

  if (!calculations || !fastModel || !flagshipModel) return null;

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <GitBranch className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <span>Hybrid Model Routing Simulator</span>
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Simulate an enterprise semantic router that handles routine queries with a fast, low-cost model and escalates complex reasoning tasks to a flagship model.
        </p>
      </div>

      {/* Model Selectors & Traffic Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
          <span className="inline-block px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-bold text-[10px] uppercase">
            Tier 1 — Fast / Routine ({fastTrafficPct}%)
          </span>
          <select
            value={fastModel.id}
            onChange={(e) => setFastModelId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} (${m.pricing.inputPer1M}/${m.pricing.outputPer1M} per 1M)
              </option>
            ))}
          </select>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
            {calculations.fastReqs.toLocaleString()} reqs/mo →{' '}
            <strong className="text-slate-900 dark:text-white">
              {formatCurrency(calculations.fastCost, workload.currency)}
            </strong>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
          <span className="inline-block px-2 py-0.5 rounded bg-purple-500/15 text-purple-700 dark:text-purple-300 font-bold text-[10px] uppercase">
            Tier 2 — Flagship Escalation ({100 - fastTrafficPct}%)
          </span>
          <select
            value={flagshipModel.id}
            onChange={(e) => setFlagshipModelId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} (${m.pricing.inputPer1M}/${m.pricing.outputPer1M} per 1M)
              </option>
            ))}
          </select>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
            {calculations.flagshipReqs.toLocaleString()} reqs/mo →{' '}
            <strong className="text-slate-900 dark:text-white">
              {formatCurrency(calculations.flagshipCost, workload.currency)}
            </strong>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
              <span>Traffic Routed to Tier 1</span>
              <span className="font-mono text-cyan-600 dark:text-cyan-400">{fastTrafficPct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={95}
              step={5}
              value={fastTrafficPct}
              onChange={(e) => setFastTrafficPct(Number(e.target.value))}
              className="w-full accent-cyan-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
              <span>Classifier Overhead (Tokens/Req)</span>
              <span className="font-mono">{routerOverheadTokens} tok</span>
            </div>
            <input
              type="range"
              min={0}
              max={500}
              step={50}
              value={routerOverheadTokens}
              onChange={(e) => setRouterOverheadTokens(Number(e.target.value))}
              className="w-full accent-slate-500"
            />
          </div>
        </div>
      </div>

      {/* Visual Split & Savings Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
            100% Flagship Baseline
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {formatCurrency(calculations.baselineMonthly, workload.currency)}
            <span className="text-xs font-normal text-slate-500">/mo</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Using {flagshipModel.name} for all requests</div>
        </div>

        <div className="bg-cyan-50/70 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-900/60 rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase text-cyan-700 dark:text-cyan-400">
            Hybrid Routed Spend
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-700 dark:text-cyan-300 mt-1">
            {formatCurrency(calculations.hybridMonthly, workload.currency)}
            <span className="text-xs font-normal opacity-75">/mo</span>
          </div>
          <div className="text-[11px] text-cyan-700/80 dark:text-cyan-400/80 mt-1">
            Includes {formatCurrency(calculations.routerCost, workload.currency)} router classifier overhead
          </div>
        </div>

        <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-400 flex items-center space-x-1">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Projected Savings</span>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-1">
            {calculations.savingsPct.toFixed(1)}%{' '}
            <span className="text-sm font-semibold">
              ({formatCurrency(calculations.monthlySavings, workload.currency)}/mo)
            </span>
          </div>
          <div className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-1 font-semibold">
            {formatCurrency(calculations.annualSavings, workload.currency)} saved annually
          </div>
        </div>
      </div>

      {/* Visual Flow Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
          <span className="flex items-center space-x-1 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
            <span>Traffic Distribution</span>
          </span>
          <span className="font-mono">
            {fastModel.name} ({fastTrafficPct}%) <ArrowRight className="inline w-3 h-3" /> {flagshipModel.name} (
            {100 - fastTrafficPct}%)
          </span>
        </div>
        <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
          <div
            style={{ width: `${fastTrafficPct}%` }}
            className="bg-cyan-500 transition-all"
            title={`Tier 1 (${fastModel.name}): ${fastTrafficPct}%`}
          />
          <div
            style={{ width: `${100 - fastTrafficPct}%` }}
            className="bg-purple-500 transition-all"
            title={`Tier 2 (${flagshipModel.name}): ${100 - fastTrafficPct}%`}
          />
        </div>
      </div>
    </div>
  );
};
