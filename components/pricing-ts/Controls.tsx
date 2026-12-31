import React from 'react';
import { CalculationConfig } from '../../src/types/pricing';
import { Sliders, DollarSign, Zap, Database } from 'lucide-react';

interface ControlsProps {
  config: CalculationConfig;
  onChange: (newConfig: CalculationConfig) => void;
  onApplyPreset: (preset: 'support' | 'rag' | 'copilot' | 'batchDoc') => void;
}

export const Controls: React.FC<ControlsProps> = ({ config, onChange, onApplyPreset }) => {
  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-6 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div className="flex items-center space-x-2">
          <Sliders className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Workload Parameters</h2>
        </div>

        {/* Currency & Presets */}
        <div className="flex items-center space-x-2 flex-wrap gap-y-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Presets:</span>
          <button
            onClick={() => onApplyPreset('support')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 transition"
          >
            Chatbot
          </button>
          <button
            onClick={() => onApplyPreset('rag')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 transition"
          >
            RAG Pipeline
          </button>
          <button
            onClick={() => onApplyPreset('copilot')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 transition"
          >
            Code Copilot
          </button>
          <button
            onClick={() => onApplyPreset('batchDoc')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 transition"
          >
            Batch Docs
          </button>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1" />

          {/* Currency Selector */}
          <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1">
            <DollarSign className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <select
              value={config.currency}
              onChange={(e) =>
                onChange({ ...config, currency: e.target.value as CalculationConfig['currency'] })
              }
              className="bg-transparent text-xs text-slate-900 dark:text-white font-medium focus:outline-none cursor-pointer"
            >
              <option value="USD" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">USD ($)</option>
              <option value="EUR" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">EUR (€)</option>
              <option value="GBP" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">GBP (£)</option>
              <option value="INR" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">INR (₹)</option>
              <option value="JPY" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">JPY (¥)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Input Tokens */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <label className="text-slate-700 dark:text-slate-300 font-medium">Input Tokens / Req</label>
            <span className="text-cyan-600 dark:text-cyan-400 font-mono font-semibold">
              {config.inputTokensPerReq.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min="100"
            max="128000"
            step="100"
            value={config.inputTokensPerReq}
            onChange={(e) =>
              onChange({ ...config, inputTokensPerReq: Number(e.target.value) })
            }
            className="w-full accent-cyan-600 dark:accent-cyan-400 bg-slate-200 dark:bg-slate-800 rounded-lg h-2 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>100</span>
            <span>32k</span>
            <span>128k</span>
          </div>
        </div>

        {/* Output Tokens */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <label className="text-slate-700 dark:text-slate-300 font-medium">Output Tokens / Req</label>
            <span className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
              {config.outputTokensPerReq.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min="50"
            max="16384"
            step="50"
            value={config.outputTokensPerReq}
            onChange={(e) =>
              onChange({ ...config, outputTokensPerReq: Number(e.target.value) })
            }
            className="w-full accent-emerald-600 dark:accent-emerald-400 bg-slate-200 dark:bg-slate-800 rounded-lg h-2 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>50</span>
            <span>4k</span>
            <span>16k</span>
          </div>
        </div>

        {/* Prompt Caching % */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <label className="text-slate-700 dark:text-slate-300 font-medium flex items-center space-x-1">
              <Database className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 inline" />
              <span>Prompt Caching</span>
            </label>
            <span className="text-amber-600 dark:text-amber-400 font-mono font-semibold">
              {config.cachedPercentage}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="95"
            step="5"
            value={config.cachedPercentage}
            onChange={(e) =>
              onChange({ ...config, cachedPercentage: Number(e.target.value) })
            }
            className="w-full accent-amber-500 dark:accent-amber-400 bg-slate-200 dark:bg-slate-800 rounded-lg h-2 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>0% (Disabled)</span>
            <span>50%</span>
            <span>95% (High RAG)</span>
          </div>
        </div>

        {/* Monthly Requests */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <label className="text-slate-700 dark:text-slate-300 font-medium">Monthly Requests</label>
            <span className="text-purple-600 dark:text-purple-400 font-mono font-semibold">
              {config.monthlyRequests.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min="1000"
            max="5000000"
            step="5000"
            value={config.monthlyRequests}
            onChange={(e) =>
              onChange({ ...config, monthlyRequests: Number(e.target.value) })
            }
            className="w-full accent-purple-600 dark:accent-purple-400 bg-slate-200 dark:bg-slate-800 rounded-lg h-2 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>1k</span>
            <span>1M</span>
            <span>5M</span>
          </div>
        </div>
      </div>

      {/* Batch API Toggle */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
        <label className="flex items-center space-x-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={config.useBatchPricing}
            onChange={(e) =>
              onChange({ ...config, useBatchPricing: e.target.checked })
            }
            className="w-4 h-4 rounded accent-cyan-500 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer"
          />
          <div>
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
              <Zap className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
              <span>Enable Batch API Pricing (50% Off)</span>
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Applies 24h asynchronous batch endpoint discounts for supported models (OpenAI, Anthropic, Google).
            </p>
          </div>
        </label>
      </div>
    </div>
  );
};
