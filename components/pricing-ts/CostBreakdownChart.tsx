import React, { useMemo } from 'react';
import { ModelCostResult, CalculationConfig, AIModel } from '../../src/types/pricing';
import { formatCurrency, calculateAllModelCosts } from '../../src/lib/calculator';
import { AI_MODELS } from '../../src/data/models';
import { BarChart3 } from 'lucide-react';

interface CostBreakdownChartProps {
  results?: ModelCostResult[];
  costResults?: ModelCostResult[];
  models?: AIModel[];
  currency?: CalculationConfig['currency'];
}

export const CostBreakdownChart: React.FC<CostBreakdownChartProps> = ({
  results,
  costResults,
  models,
  currency = 'USD',
}) => {
  const effectiveResults = useMemo<ModelCostResult[]>(() => {
    if (Array.isArray(results) && results.length > 0) return results;
    if (Array.isArray(costResults) && costResults.length > 0) return costResults;
    if (Array.isArray(models) && models.length > 0) return calculateAllModelCosts(models);
    return calculateAllModelCosts(AI_MODELS);
  }, [results, costResults, models]);

  // Sort and pick top 6 models for clear breakdown visualization
  const topModels = useMemo(() => {
    return [...effectiveResults]
      .sort((a, b) => b.totalMonthlyCost - a.totalMonthlyCost)
      .slice(0, 6);
  }, [effectiveResults]);

  const maxTotal = Math.max(...topModels.map((m) => m.totalMonthlyCost), 1);

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>Monthly Cost Component Breakdown</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Visual comparison of Regular Input, Cached Input, and Output generation spend.
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-4 text-[11px]">
          <span className="flex items-center space-x-1.5 text-slate-700 dark:text-slate-300">
            <span className="w-3 h-3 rounded-sm bg-cyan-500 inline-block" />
            <span>Regular Input</span>
          </span>
          <span className="flex items-center space-x-1.5 text-slate-700 dark:text-slate-300">
            <span className="w-3 h-3 rounded-sm bg-amber-500 inline-block" />
            <span>Cached Input</span>
          </span>
          <span className="flex items-center space-x-1.5 text-slate-700 dark:text-slate-300">
            <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
            <span>Output Generation</span>
          </span>
        </div>
      </div>

      {/* Stacked Bars List */}
      <div className="space-y-4 pt-1">
        {topModels.map((res) => {
          const inputPct = (res.monthlyInputCost / maxTotal) * 100;
          const cachedPct = (res.monthlyCachedCost / maxTotal) * 100;
          const outputPct = (res.monthlyOutputCost / maxTotal) * 100;

          return (
            <div key={res.model.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">{res.model.name}</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatCurrency(res.totalMonthlyCost, currency)}
                </span>
              </div>

              {/* Stacked Bar Container */}
              <div className="w-full bg-slate-100 dark:bg-slate-950 rounded-full h-3.5 flex overflow-hidden border border-slate-200 dark:border-slate-800">
                {inputPct > 0 && (
                  <div
                    style={{ width: `${inputPct}%` }}
                    className="bg-cyan-500 hover:bg-cyan-400 transition-all"
                    title={`Regular Input: ${formatCurrency(res.monthlyInputCost, currency)}`}
                  />
                )}
                {cachedPct > 0 && (
                  <div
                    style={{ width: `${cachedPct}%` }}
                    className="bg-amber-500 hover:bg-amber-400 transition-all"
                    title={`Cached Input: ${formatCurrency(res.monthlyCachedCost, currency)}`}
                  />
                )}
                {outputPct > 0 && (
                  <div
                    style={{ width: `${outputPct}%` }}
                    className="bg-emerald-500 hover:bg-emerald-400 transition-all"
                    title={`Output: ${formatCurrency(res.monthlyOutputCost, currency)}`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
