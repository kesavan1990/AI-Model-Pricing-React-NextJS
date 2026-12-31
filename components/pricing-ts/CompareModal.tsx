import React, { useState, useMemo } from 'react';
import { ModelCostResult, CalculationConfig, AIModel } from '../../src/types/pricing';
import { PROVIDERS } from '../../src/data/providers';
import { formatCurrency, formatNumber, calculateAllModelCosts } from '../../src/lib/calculator';
import { AI_MODELS } from '../../src/data/models';
import { X, Check, Award, Scale, Plus } from 'lucide-react';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedResults?: ModelCostResult[];
  results?: ModelCostResult[];
  costResults?: ModelCostResult[];
  models?: AIModel[];
  currency?: CalculationConfig['currency'];
  onRemoveModel?: (modelId: string) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  onClose,
  selectedResults,
  results,
  costResults,
  models,
  currency = 'USD',
  onRemoveModel,
}) => {
  const allAvailableResults = useMemo<ModelCostResult[]>(() => {
    if (Array.isArray(results) && results.length > 0) return results;
    if (Array.isArray(costResults) && costResults.length > 0) return costResults;
    if (Array.isArray(models) && models.length > 0) return calculateAllModelCosts(models);
    return calculateAllModelCosts(AI_MODELS);
  }, [results, costResults, models]);

  // Default selected model IDs if none provided
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>([
    'claude-3-7-sonnet',
    'gpt-4o',
    'gemini-2-0-flash',
    'deepseek-r1',
  ]);

  const activeSelectedResults = useMemo<ModelCostResult[]>(() => {
    if (Array.isArray(selectedResults) && selectedResults.length > 0) {
      return selectedResults;
    }
    return allAvailableResults.filter((r) => internalSelectedIds.includes(r.model.id));
  }, [selectedResults, allAvailableResults, internalSelectedIds]);

  const handleRemove = (id: string) => {
    if (onRemoveModel) {
      onRemoveModel(id);
    } else {
      setInternalSelectedIds((prev) => prev.filter((mId) => mId !== id));
    }
  };

  const handleAddModel = (id: string) => {
    if (!internalSelectedIds.includes(id)) {
      setInternalSelectedIds((prev) => [...prev, id]);
    }
  };

  if (!isOpen) return null;

  const lowestMonthly = activeSelectedResults.length > 0
    ? Math.min(...activeSelectedResults.map((r) => r.totalMonthlyCost))
    : 0;

  const unselectedModels = allAvailableResults.filter(
    (r) => !activeSelectedResults.some((s) => s.model.id === r.model.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden transition-colors">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded-xl border border-cyan-500/20">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Side-by-Side Model Comparison</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Comparing {activeSelectedResults.length} selected models across economics, context limits, and benchmarks.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {unselectedModels.length > 0 && (
              <div className="flex items-center space-x-1.5">
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleAddModel(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="bg-slate-100 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="">+ Add model to compare...</option>
                  {unselectedModels.map((r) => (
                    <option key={r.model.id} value={r.model.id}>
                      {r.model.name} ({r.model.provider})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Table Content */}
        <div className="p-6 overflow-x-auto flex-1">
          {activeSelectedResults.length === 0 ? (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-sm">
              No models selected for comparison. Use the dropdown above to add models.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="py-4 px-4 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider w-44">
                    Feature / Metric
                  </th>
                  {activeSelectedResults.map((res) => {
                    const prov = PROVIDERS[res.model.provider] || { badgeBg: 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700', badgeText: res.model.provider };
                    return (
                      <th key={res.model.id} className="py-4 px-4 min-w-[200px]">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${prov.badgeBg}`}>
                              {prov.badgeText}
                            </span>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{res.model.name}</h3>
                          </div>
                          {activeSelectedResults.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemove(res.model.id)}
                              className="text-slate-400 hover:text-rose-500 p-1"
                              title="Remove from comparison"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 font-mono">
                {/* Estimated Monthly Run */}
                <tr className="bg-slate-50 dark:bg-slate-950/40">
                  <td className="py-3.5 px-4 font-sans font-semibold text-slate-700 dark:text-slate-300">
                    Monthly Total
                  </td>
                  {activeSelectedResults.map((res) => {
                    const isLowest = res.totalMonthlyCost === lowestMonthly;
                    return (
                      <td key={res.model.id} className="py-3.5 px-4">
                        <span className={`text-base font-extrabold ${isLowest ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                          {formatCurrency(res.totalMonthlyCost, currency)}
                        </span>
                        {isLowest ? (
                          <span className="block text-[10px] text-emerald-600 dark:text-emerald-400 font-sans font-semibold">
                            ★ Lowest Cost
                          </span>
                        ) : (
                          <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-sans">
                            +{formatCurrency(res.totalMonthlyCost - lowestMonthly, currency)} / mo
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                {/* Cost Per Single Request */}
                <tr>
                  <td className="py-3 px-4 font-sans text-slate-500 dark:text-slate-400">Cost / Request</td>
                  {activeSelectedResults.map((res) => (
                    <td key={res.model.id} className="py-3 px-4 text-slate-800 dark:text-slate-200">
                      {formatCurrency(res.costPerRequest, currency)}
                    </td>
                  ))}
                </tr>

                {/* Standard Input Rate */}
                <tr>
                  <td className="py-3 px-4 font-sans text-slate-500 dark:text-slate-400">Input Price / 1M</td>
                  {activeSelectedResults.map((res) => (
                    <td key={res.model.id} className="py-3 px-4 text-slate-800 dark:text-slate-200">
                      ${res.model.pricing.inputPer1M.toFixed(2)}
                    </td>
                  ))}
                </tr>

                {/* Standard Output Rate */}
                <tr>
                  <td className="py-3 px-4 font-sans text-slate-500 dark:text-slate-400">Output Price / 1M</td>
                  {activeSelectedResults.map((res) => (
                    <td key={res.model.id} className="py-3 px-4 text-slate-800 dark:text-slate-200">
                      ${res.model.pricing.outputPer1M.toFixed(2)}
                    </td>
                  ))}
                </tr>

                {/* Prompt Caching Rate */}
                <tr>
                  <td className="py-3 px-4 font-sans text-slate-500 dark:text-slate-400">Cached Input / 1M</td>
                  {activeSelectedResults.map((res) => (
                    <td key={res.model.id} className="py-3 px-4 text-amber-600 dark:text-amber-300 font-semibold">
                      {res.model.supportsPromptCaching
                        ? `$${(res.model.pricing.cachedInputPer1M ?? res.model.pricing.inputPer1M * 0.5).toFixed(3)}`
                        : 'No Caching'}
                    </td>
                  ))}
                </tr>

                {/* Context Window */}
                <tr>
                  <td className="py-3 px-4 font-sans text-slate-500 dark:text-slate-400">Context Window</td>
                  {activeSelectedResults.map((res) => (
                    <td key={res.model.id} className="py-3 px-4 text-slate-800 dark:text-slate-200">
                      {formatNumber(res.model.contextWindow)} tokens
                    </td>
                  ))}
                </tr>

                {/* Max Output Tokens */}
                <tr>
                  <td className="py-3 px-4 font-sans text-slate-500 dark:text-slate-400">Max Output Tokens</td>
                  {activeSelectedResults.map((res) => (
                    <td key={res.model.id} className="py-3 px-4 text-slate-800 dark:text-slate-200">
                      {formatNumber(res.model.maxOutputTokens)} tokens
                    </td>
                  ))}
                </tr>

                {/* Arena Elo */}
                <tr>
                  <td className="py-3 px-4 font-sans text-slate-500 dark:text-slate-400">LMSYS Arena Elo</td>
                  {activeSelectedResults.map((res) => (
                    <td key={res.model.id} className="py-3 px-4 text-amber-600 dark:text-amber-400 font-bold">
                      {res.model.benchmarks?.arenaElo ? (
                        <span className="flex items-center space-x-1">
                          <Award className="w-3.5 h-3.5" />
                          <span>{res.model.benchmarks.arenaElo}</span>
                        </span>
                      ) : (
                        'N/A'
                      )}
                    </td>
                  ))}
                </tr>

                {/* Batch API Support */}
                <tr>
                  <td className="py-3 px-4 font-sans text-slate-500 dark:text-slate-400">Batch API (50% Off)</td>
                  {activeSelectedResults.map((res) => (
                    <td key={res.model.id} className="py-3 px-4 font-sans">
                      {res.model.supportsBatchApi ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Supported</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">Not available</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between text-xs">
          <span className="text-slate-600 dark:text-slate-400">
            Calculated with current workload settings.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold transition shadow-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
