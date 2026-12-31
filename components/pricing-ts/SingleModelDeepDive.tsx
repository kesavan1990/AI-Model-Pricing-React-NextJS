import React from 'react';
import { ModelCostResult, CalculationConfig } from '../../src/types/pricing';
import { PROVIDERS } from '../../src/data/providers';
import { formatCurrency, formatNumber } from '../../src/lib/calculator';
import { Database, Zap, Cpu, Award, CheckCircle } from 'lucide-react';

interface SingleModelDeepDiveProps {
  result: ModelCostResult;
  currency: CalculationConfig['currency'];
}

export const SingleModelDeepDive: React.FC<SingleModelDeepDiveProps> = ({ result, currency }) => {
  const { model, totalMonthlyCost, costPerRequest, monthlyInputCost, monthlyCachedCost, monthlyOutputCost, savingsFromCaching, savingsFromBatch } = result;
  const providerMeta = PROVIDERS[model.provider];

  return (
    <div className="bg-white/95 dark:bg-gradient-to-br dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 transition-colors">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${providerMeta.badgeBg}`}>
              {providerMeta.badgeText}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{model.name}</h3>
            {model.releaseDate && (
              <span className="text-[10px] text-slate-500 font-mono">Released {model.releaseDate}</span>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{model.description}</p>
        </div>

        <div className="text-right sm:border-l sm:border-slate-200 dark:sm:border-slate-800 sm:pl-6">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Estimated Monthly Run</span>
          <span className="text-2xl font-black text-cyan-600 dark:text-cyan-400 font-mono tracking-tight">
            {formatCurrency(totalMonthlyCost, currency)}
          </span>
          <span className="text-[11px] text-slate-500 block font-mono">
            {formatCurrency(costPerRequest, currency)} / request
          </span>
        </div>
      </div>

      {/* Itemized Cost Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Regular Input Tokens */}
        <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center space-x-1">
            <Cpu className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>Regular Input Cost</span>
          </span>
          <div className="mt-2 text-lg font-bold text-slate-900 dark:text-white font-mono">
            {formatCurrency(monthlyInputCost, currency)}
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            Rate: ${model.pricing.inputPer1M.toFixed(2)}/1M
          </span>
        </div>

        {/* Cached Input Tokens */}
        <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center space-x-1">
            <Database className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Cached Input Cost</span>
          </span>
          <div className="mt-2 text-lg font-bold text-amber-600 dark:text-amber-300 font-mono">
            {formatCurrency(monthlyCachedCost, currency)}
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            {model.supportsPromptCaching
              ? `Cached: $${(model.pricing.cachedInputPer1M ?? model.pricing.inputPer1M * 0.5).toFixed(3)}/1M`
              : 'Caching not supported'}
          </span>
        </div>

        {/* Output Tokens */}
        <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center space-x-1">
            <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Output Generation Cost</span>
          </span>
          <div className="mt-2 text-lg font-bold text-emerald-600 dark:text-emerald-300 font-mono">
            {formatCurrency(monthlyOutputCost, currency)}
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            Rate: ${model.pricing.outputPer1M.toFixed(2)}/1M
          </span>
        </div>
      </div>

      {/* Model Spec Badges & Benchmarks */}
      <div className="pt-2 flex flex-wrap items-center justify-between text-xs gap-3">
        <div className="flex items-center space-x-3 flex-wrap gap-y-2">
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-300">
            Context: {formatNumber(model.contextWindow)} tokens
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-300">
            Max Output: {formatNumber(model.maxOutputTokens)} tokens
          </span>
          {model.benchmarks?.arenaElo && (
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/60 font-mono text-amber-800 dark:text-amber-300 flex items-center space-x-1 font-semibold">
              <Award className="w-3.5 h-3.5" />
              <span>Elo: {model.benchmarks.arenaElo}</span>
            </span>
          )}
        </div>

        {(savingsFromCaching > 0 || savingsFromBatch > 0) && (
          <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
            <CheckCircle className="w-4 h-4" />
            <span>
              Total Savings: {formatCurrency(savingsFromCaching + savingsFromBatch, currency)}/mo
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
