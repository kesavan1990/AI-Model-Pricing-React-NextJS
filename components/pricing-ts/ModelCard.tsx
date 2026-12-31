import React from 'react';
import { ModelCostResult, CalculationConfig } from '../../src/types/pricing';
import { PROVIDERS } from '../../src/data/providers';
import { formatCurrency } from '../../src/lib/calculator';
import { Zap, Database, Award, CheckSquare, Square } from 'lucide-react';

interface ModelCardProps {
  result: ModelCostResult;
  currency: CalculationConfig['currency'];
  isLowestCost?: boolean;
  isCompared?: boolean;
  onToggleCompare?: (modelId: string) => void;
}

export const ModelCard: React.FC<ModelCardProps> = ({
  result,
  currency,
  isLowestCost,
  isCompared,
  onToggleCompare,
}) => {
  const { model, totalMonthlyCost, costPerRequest, savingsFromCaching, savingsFromBatch } = result;
  const providerMeta = PROVIDERS[model.provider];

  return (
    <div
      className={`relative rounded-2xl bg-white/95 dark:bg-slate-900/80 border p-5 flex flex-col justify-between transition-all hover:shadow-2xl hover:border-slate-300 dark:hover:border-slate-700 group ${
        isCompared
          ? 'border-cyan-500 shadow-lg shadow-cyan-950/40 bg-slate-50 dark:bg-slate-900'
          : isLowestCost
          ? 'border-emerald-500/50 shadow-emerald-500/10'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Top Banner */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${providerMeta.badgeBg}`}
          >
            {providerMeta.badgeText}
          </span>

          <div className="flex items-center space-x-1.5">
            {isLowestCost && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                Best Value
              </span>
            )}

            {/* Compare Checkbox */}
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(model.id)}
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border flex items-center space-x-1 transition ${
                  isCompared
                    ? 'bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 border-cyan-400 dark:border-cyan-700 font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Select model for side-by-side comparison"
              >
                {isCompared ? (
                  <CheckSquare className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                ) : (
                  <Square className="w-3 h-3" />
                )}
                <span>Compare</span>
              </button>
            )}
          </div>
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition">
          {model.name}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 min-h-[32px]">
          {model.description}
        </p>

        {/* Pricing Rates Spec */}
        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-100 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Input / 1M</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              ${model.pricing.inputPer1M.toFixed(2)}
            </span>
          </div>
          <div className="bg-slate-100 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Output / 1M</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              ${model.pricing.outputPer1M.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Benchmarks if present */}
        {model.benchmarks && (
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
            <span className="flex items-center space-x-1">
              <Award className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Arena Elo:</span>
            </span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
              {model.benchmarks.arenaElo ?? 'N/A'}
            </span>
          </div>
        )}
      </div>

      {/* Calculated Total Section */}
      <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">Monthly Total</span>
          <span className="text-xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight">
            {formatCurrency(totalMonthlyCost, currency)}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Cost / Request</span>
          <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
            {formatCurrency(costPerRequest, currency)}
          </span>
        </div>

        {/* Savings Indicators */}
        {(savingsFromCaching > 0 || savingsFromBatch > 0) && (
          <div className="pt-2 text-[10px] text-emerald-600 dark:text-emerald-400 flex flex-col space-y-0.5 font-medium">
            {savingsFromCaching > 0 && (
              <span className="flex items-center space-x-1">
                <Database className="w-3 h-3" />
                <span>Saved {formatCurrency(savingsFromCaching, currency)} via Caching</span>
              </span>
            )}
            {savingsFromBatch > 0 && (
              <span className="flex items-center space-x-1">
                <Zap className="w-3 h-3" />
                <span>Saved {formatCurrency(savingsFromBatch, currency)} via Batch API</span>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
