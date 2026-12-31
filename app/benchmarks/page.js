'use client';

import { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { CostBenchmarkChart } from '../../components/pricing-ts/CostBenchmarkChart';
import { CostBreakdownChart } from '../../components/pricing-ts/CostBreakdownChart';
import { AI_MODELS } from '../../src/data/models';
import { calculateAllModelCosts } from '../../src/lib/calculator';
import { Activity, BarChart3, HelpCircle, Sparkles, Layers, Sliders, CheckCircle2, TrendingUp } from 'lucide-react';

export default function BenchmarksPage() {
  const [metric, setMetric] = useState('mmlu');
  const [showGuide, setShowGuide] = useState(true);
  const [config, setConfig] = useState({
    inputTokensPerReq: 1000,
    outputTokensPerReq: 500,
    cachedPercentage: 30,
    monthlyRequests: 100000,
    useBatchPricing: false,
    currency: 'USD',
  });

  const costResults = calculateAllModelCosts(AI_MODELS, config);

  const applyPreset = (preset) => {
    switch (preset) {
      case 'support':
        setConfig({
          inputTokensPerReq: 800,
          outputTokensPerReq: 300,
          cachedPercentage: 20,
          monthlyRequests: 250000,
          useBatchPricing: false,
          currency: config.currency,
        });
        break;
      case 'rag':
        setConfig({
          inputTokensPerReq: 12000,
          outputTokensPerReq: 600,
          cachedPercentage: 70,
          monthlyRequests: 50000,
          useBatchPricing: false,
          currency: config.currency,
        });
        break;
      case 'copilot':
        setConfig({
          inputTokensPerReq: 4000,
          outputTokensPerReq: 1200,
          cachedPercentage: 40,
          monthlyRequests: 150000,
          useBatchPricing: false,
          currency: config.currency,
        });
        break;
      case 'batch':
        setConfig({
          inputTokensPerReq: 25000,
          outputTokensPerReq: 2000,
          cachedPercentage: 10,
          monthlyRequests: 20000,
          useBatchPricing: true,
          currency: config.currency,
        });
        break;
      default:
        setConfig({
          inputTokensPerReq: 1000,
          outputTokensPerReq: 500,
          cachedPercentage: 30,
          monthlyRequests: 100000,
          useBatchPricing: false,
          currency: config.currency,
        });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 bg-cyan-500/10 dark:bg-cyan-500/20 rounded-xl text-cyan-600 dark:text-cyan-400">
                <Activity className="w-5 h-5" />
              </span>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white" style={{ color: 'var(--theme-text)' }}>
                Cost vs. Intelligence Benchmarks
              </h1>
            </div>
            <p className="text-sm mt-1 max-w-3xl text-slate-600 dark:text-slate-400" style={{ color: 'var(--theme-text-muted)' }}>
              Compare AI models across industry benchmarks (MMLU, Arena Elo, HumanEval, GSM8K) against their API pricing to identify the highest-value frontier and budget models.
            </p>
          </div>

          <button
            onClick={() => setShowGuide(!showGuide)}
            className="self-start md:self-auto flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition"
          >
            <HelpCircle className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>{showGuide ? 'Hide Guide' : 'How to Read This Page'}</span>
          </button>
        </div>

        {/* Educational / Explanatory Guide Card */}
        {showGuide && (
          <div className="bg-slate-50 dark:bg-slate-900/70 border border-cyan-200 dark:border-cyan-900/50 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 text-cyan-700 dark:text-cyan-400 text-sm font-bold">
              <Sparkles className="w-4 h-4" />
              <span>Quick Guide: Making Sense of the Benchmark Charts</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-slate-100">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>1. The Sweet Spot (Top-Left)</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  The <strong>X-axis is API cost</strong> (logarithmic scale) and the <strong>Y-axis is intelligence score</strong>. Models positioned near the <strong>top-left corner</strong> deliver top-tier intelligence at the lowest price.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-slate-100">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  <span>2. The Pareto Frontier Line</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  The dashed line connects the most cost-effective models at each price tier. Any model below this curve costs more for less benchmark performance.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-slate-100">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>3. Cost Component Breakdown</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Shows how monthly spend is split between <strong className="text-cyan-600 dark:text-cyan-400">Regular Input</strong>, <strong className="text-amber-600 dark:text-amber-400">Cached Input</strong> (50-90% discount), and <strong className="text-emerald-600 dark:text-emerald-400">Output Generation</strong>.
                </p>
              </div>
            </div>

            {/* Metric Definitions Bar */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap gap-4 text-[11px] text-slate-600 dark:text-slate-400">
              <span><strong>MMLU:</strong> Multi-task academic test across 57 subjects (0–100%)</span>
              <span>•</span>
              <span><strong>Arena Elo:</strong> LMSYS Chatbot Arena human preference rating (Higher = Better)</span>
              <span>•</span>
              <span><strong>Coding:</strong> HumanEval Python programming benchmark (0–100%)</span>
              <span>•</span>
              <span><strong>Math / Reasoning:</strong> GSM8K grade school math accuracy (0–100%)</span>
            </div>
          </div>
        )}

        {/* Workload Simulation Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3 text-xs">
            <Sliders className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">Simulation Baseline: </span>
              <span className="text-slate-600 dark:text-slate-400 font-mono">
                {config.monthlyRequests.toLocaleString()} reqs/mo • {config.inputTokensPerReq} in / {config.outputTokensPerReq} out tokens • {config.cachedPercentage}% cached
                {config.useBatchPricing ? ' • Batch (50% Off)' : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs overflow-x-auto pb-1 md:pb-0">
            <span className="text-slate-500 font-semibold text-[11px]">Presets:</span>
            <button
              onClick={() => applyPreset('default')}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition text-[11px] font-medium"
            >
              Standard
            </button>
            <button
              onClick={() => applyPreset('support')}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition text-[11px] font-medium"
            >
              Support Bot
            </button>
            <button
              onClick={() => applyPreset('rag')}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition text-[11px] font-medium"
            >
              RAG Pipeline
            </button>
            <button
              onClick={() => applyPreset('copilot')}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition text-[11px] font-medium"
            >
              Code Copilot
            </button>
            <button
              onClick={() => applyPreset('batch')}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition text-[11px] font-medium"
            >
              Batch Docs
            </button>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CostBenchmarkChart
            models={AI_MODELS}
            costResults={costResults}
            selectedMetric={metric}
            onMetricChange={setMetric}
          />
          <CostBreakdownChart
            costResults={costResults.slice(0, 10)}
            currency={config.currency}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
