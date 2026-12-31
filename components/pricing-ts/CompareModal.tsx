import React from 'react';
import { ModelCostResult, CalculationConfig } from '../../src/types/pricing';
import { PROVIDERS } from '../../src/data/providers';
import { formatCurrency, formatNumber } from '../../src/lib/calculator';
import { X, Check, Award, Scale } from 'lucide-react';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedResults: ModelCostResult[];
  currency: CalculationConfig['currency'];
  onRemoveModel: (modelId: string) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  onClose,
  selectedResults,
  currency,
  onRemoveModel,
}) => {
  if (!isOpen || selectedResults.length === 0) return null;

  const lowestMonthly = Math.min(...selectedResults.map((r) => r.totalMonthlyCost));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Side-by-Side Model Comparison</h2>
              <p className="text-xs text-slate-400">
                Comparing {selectedResults.length} selected models across economics, context limits, and benchmarks.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Table Content */}
        <div className="p-6 overflow-x-auto flex-1">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="py-4 px-4 text-slate-400 uppercase text-[10px] tracking-wider w-44">
                  Feature / Metric
                </th>
                {selectedResults.map((res) => {
                  const prov = PROVIDERS[res.model.provider];
                  return (
                    <th key={res.model.id} className="py-4 px-4 min-w-[200px]">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${prov.badgeBg}`}>
                            {prov.badgeText}
                          </span>
                          <h3 className="text-sm font-bold text-white mt-1.5">{res.model.name}</h3>
                        </div>
                        {selectedResults.length > 2 && (
                          <button
                            type="button"
                            onClick={() => onRemoveModel(res.model.id)}
                            className="text-slate-500 hover:text-rose-400 p-1"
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

            <tbody className="divide-y divide-slate-800/60 font-mono">
              {/* Estimated Monthly Run */}
              <tr className="bg-slate-950/40">
                <td className="py-3.5 px-4 font-sans font-semibold text-slate-300">
                  Monthly Total
                </td>
                {selectedResults.map((res) => {
                  const isLowest = res.totalMonthlyCost === lowestMonthly;
                  return (
                    <td key={res.model.id} className="py-3.5 px-4">
                      <span className={`text-base font-extrabold ${isLowest ? 'text-emerald-400' : 'text-white'}`}>
                        {formatCurrency(res.totalMonthlyCost, currency)}
                      </span>
                      {isLowest ? (
                        <span className="block text-[10px] text-emerald-400 font-sans font-semibold">
                          ★ Lowest Cost
                        </span>
                      ) : (
                        <span className="block text-[10px] text-slate-400 font-sans">
                          +{formatCurrency(res.totalMonthlyCost - lowestMonthly, currency)} / mo
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* Cost Per Single Request */}
              <tr>
                <td className="py-3 px-4 font-sans text-slate-400">Cost / Request</td>
                {selectedResults.map((res) => (
                  <td key={res.model.id} className="py-3 px-4 text-slate-200">
                    {formatCurrency(res.costPerRequest, currency)}
                  </td>
                ))}
              </tr>

              {/* Standard Input Rate */}
              <tr>
                <td className="py-3 px-4 font-sans text-slate-400">Input Price / 1M</td>
                {selectedResults.map((res) => (
                  <td key={res.model.id} className="py-3 px-4 text-slate-200">
                    ${res.model.pricing.inputPer1M.toFixed(2)}
                  </td>
                ))}
              </tr>

              {/* Standard Output Rate */}
              <tr>
                <td className="py-3 px-4 font-sans text-slate-400">Output Price / 1M</td>
                {selectedResults.map((res) => (
                  <td key={res.model.id} className="py-3 px-4 text-slate-200">
                    ${res.model.pricing.outputPer1M.toFixed(2)}
                  </td>
                ))}
              </tr>

              {/* Prompt Caching Rate */}
              <tr>
                <td className="py-3 px-4 font-sans text-slate-400">Cached Input / 1M</td>
                {selectedResults.map((res) => (
                  <td key={res.model.id} className="py-3 px-4 text-amber-300">
                    {res.model.supportsPromptCaching
                      ? `$${(res.model.pricing.cachedInputPer1M ?? res.model.pricing.inputPer1M * 0.5).toFixed(3)}`
                      : 'No Caching'}
                  </td>
                ))}
              </tr>

              {/* Context Window */}
              <tr>
                <td className="py-3 px-4 font-sans text-slate-400">Context Window</td>
                {selectedResults.map((res) => (
                  <td key={res.model.id} className="py-3 px-4 text-slate-200">
                    {formatNumber(res.model.contextWindow)} tokens
                  </td>
                ))}
              </tr>

              {/* Max Output Tokens */}
              <tr>
                <td className="py-3 px-4 font-sans text-slate-400">Max Output Tokens</td>
                {selectedResults.map((res) => (
                  <td key={res.model.id} className="py-3 px-4 text-slate-200">
                    {formatNumber(res.model.maxOutputTokens)} tokens
                  </td>
                ))}
              </tr>

              {/* Arena Elo */}
              <tr>
                <td className="py-3 px-4 font-sans text-slate-400">LMSYS Arena Elo</td>
                {selectedResults.map((res) => (
                  <td key={res.model.id} className="py-3 px-4 text-amber-400 font-bold">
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
                <td className="py-3 px-4 font-sans text-slate-400">Batch API (50% Off)</td>
                {selectedResults.map((res) => (
                  <td key={res.model.id} className="py-3 px-4 font-sans">
                    {res.model.supportsBatchApi ? (
                      <span className="text-emerald-400 flex items-center space-x-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Supported</span>
                      </span>
                    ) : (
                      <span className="text-slate-500">Not available</span>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            Calculated for current workload settings.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
