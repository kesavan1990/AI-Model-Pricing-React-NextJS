import React, { useState, useMemo, useEffect } from 'react';
import { ModelCostResult, CalculationConfig, AIModel } from '../../src/types/pricing';
import { PROVIDERS } from '../../src/data/providers';
import { formatCurrency, calculateAllModelCosts } from '../../src/lib/calculator';
import { AI_MODELS } from '../../src/data/models';
import { Activity, Award, Info } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface CostBenchmarkChartProps {
  results?: ModelCostResult[];
  costResults?: ModelCostResult[];
  models?: AIModel[];
  currency?: CalculationConfig['currency'];
  selectedMetric?: string;
  onMetricChange?: (metric: string) => void;
}

export const CostBenchmarkChart: React.FC<CostBenchmarkChartProps> = ({
  results,
  costResults,
  models,
  currency = 'USD',
  selectedMetric: controlledMetric,
  onMetricChange,
}) => {
  const [internalMetric, setInternalMetric] = useState<string>('arenaElo');
  const [viewMode, setViewMode] = useState<'chart' | 'list'>('chart');
  const [chartDensity, setChartDensity] = useState<'top8' | 'all'>('all');
  const [hoveredResult, setHoveredResult] = useState<ModelCostResult | null>(null);
  const [selectedResult, setSelectedResult] = useState<ModelCostResult | null>(null);
  const activeResult = hoveredResult || selectedResult;

  // On mobile phones (< 768px), default to readable List View + Top 8 chart density
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setViewMode('list');
      setChartDensity('top8');
    }
  }, []);

  let isLight = false;
  try {
    const themeCtx = useTheme();
    isLight = themeCtx?.theme === 'light';
  } catch {
    if (typeof document !== 'undefined') {
      isLight = document.documentElement.getAttribute('data-theme') === 'light';
    }
  }

  const activeMetric = controlledMetric || internalMetric;
  const setMetric = onMetricChange || setInternalMetric;

  // Resilient calculation of cost results
  const effectiveResults = useMemo<ModelCostResult[]>(() => {
    if (Array.isArray(results) && results.length > 0) return results;
    if (Array.isArray(costResults) && costResults.length > 0) return costResults;
    if (Array.isArray(models) && models.length > 0) return calculateAllModelCosts(models);
    return calculateAllModelCosts(AI_MODELS);
  }, [results, costResults, models]);

  // Extract metric score helper
  const getScore = (r: ModelCostResult): number | undefined => {
    const b = r.model.benchmarks;
    if (!b) return undefined;
    if (activeMetric === 'arenaElo') return b.arenaElo;
    if (activeMetric === 'mmlu') return b.mmlu;
    if (activeMetric === 'code' || activeMetric === 'humanEval') return b.humanEval;
    if (activeMetric === 'reasoning' || activeMetric === 'gsm8k') return b.gsm8k;
    return b.arenaElo ?? b.mmlu;
  };

  // Filter models that have the chosen benchmark score
  const benchmarkModels = useMemo(() => {
    return effectiveResults.filter((r) => {
      const score = getScore(r);
      return score !== undefined && score !== null && !isNaN(score);
    });
  }, [effectiveResults, activeMetric]);

  // Visible scatter plot models (Top 8 best-value/highest-score or All) to prevent mobile crowding
  const visibleChartModels = useMemo(() => {
    if (chartDensity === 'all' || benchmarkModels.length <= 8) return benchmarkModels;
    const byScore = [...benchmarkModels].sort((a, b) => (getScore(b) || 0) - (getScore(a) || 0));
    const popular = byScore.filter((r) => r.model.isPopular);
    const chosen = [...popular];
    for (const r of byScore) {
      if (chosen.length >= 8) break;
      if (!chosen.some((c) => c.model.id === r.model.id)) chosen.push(r);
    }
    return chosen.slice(0, 8);
  }, [benchmarkModels, chartDensity, activeMetric]);

  // Dynamic bounds for different metrics
  const isElo = activeMetric === 'arenaElo';
  const minScore = isElo ? 1180 : 60;
  const maxScore = isElo ? 1420 : 100;
  const minCost = 0.05;
  const maxCost = 15.0; // Input price per 1M in USD

  const chartWidth = 720;
  const chartHeight = 360;
  const padding = { top: 30, right: 30, bottom: 50, left: 72 };

  const plotWidth = chartWidth - padding.left - padding.right;
  const plotHeight = chartHeight - padding.top - padding.bottom;

  // Convert (Input Cost $/1M, Score) to (x, y) coordinates
  const getX = (inputPer1M: number) => {
    const minLog = Math.log10(minCost);
    const maxLog = Math.log10(maxCost);
    const costLog = Math.log10(Math.max(minCost, Math.min(maxCost, inputPer1M || 0.05)));
    return padding.left + ((costLog - minLog) / (maxLog - minLog)) * plotWidth;
  };

  const getY = (score: number) => {
    const clamped = Math.max(minScore, Math.min(maxScore, score));
    return padding.top + plotHeight - ((clamped - minScore) / (maxScore - minScore)) * plotHeight;
  };

  const xTicks = [0.1, 0.5, 1.0, 3.0, 10.0, 15.0];
  const yTicks = isElo ? [1200, 1250, 1300, 1350, 1400] : [65, 75, 85, 95];

  const metricLabel = isElo
    ? 'LMSYS Arena Elo'
    : activeMetric === 'mmlu'
    ? 'MMLU Accuracy (%)'
    : activeMetric === 'humanEval' || activeMetric === 'code'
    ? 'HumanEval Code (%)'
    : 'GSM8K Reasoning (%)';

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Activity className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <span>Cost vs. Intelligence Matrix</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Hover over any model node to inspect its cost and benchmark score.
          </p>
        </div>

        {/* Metric Selector & View Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setMetric('arenaElo')}
              className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                activeMetric === 'arenaElo'
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Arena Elo
            </button>
            <button
              type="button"
              onClick={() => setMetric('mmlu')}
              className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                activeMetric === 'mmlu'
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              MMLU
            </button>
            <button
              type="button"
              onClick={() => setMetric('code')}
              className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                activeMetric === 'code' || activeMetric === 'humanEval'
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Coding
            </button>
            <button
              type="button"
              onClick={() => setMetric('reasoning')}
              className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                activeMetric === 'reasoning' || activeMetric === 'gsm8k'
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Math
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('chart')}
              className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                viewMode === 'chart'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Chart
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              List View
            </button>
            {viewMode === 'chart' && benchmarkModels.length > 8 && (
              <button
                type="button"
                onClick={() => setChartDensity((d) => (d === 'top8' ? 'all' : 'top8'))}
                className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 whitespace-nowrap"
                title="Toggle between Top 8 key models and all models on the chart"
              >
                {chartDensity === 'top8' ? `Top 8 / ${benchmarkModels.length}` : 'All Models'}
              </button>
            )}
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {[...benchmarkModels]
            .sort((a, b) => (getScore(b) || 0) - (getScore(a) || 0))
            .map((res, idx) => {
              const score = getScore(res);
              const prov = PROVIDERS[res.model.provider];
              return (
                <div
                  key={res.model.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-400">#{idx + 1}</span>
                      <span className="font-bold text-slate-900 dark:text-white truncate">{res.model.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                      {prov?.name || res.model.provider} · In ${res.model.pricing.inputPer1M}/1M · Out ${res.model.pricing.outputPer1M}/1M
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono">
                    <div className="font-bold text-amber-600 dark:text-amber-400 text-sm">
                      {score}{!isElo ? '%' : ''}
                    </div>
                    <div className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-400">
                      {formatCurrency(res.totalMonthlyCost, currency)}/mo
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      ) : (
      /* Responsive SVG Chart Container — full readable size on mobile with smooth horizontal pan */
      <div className="relative w-full">
        <div className="md:hidden text-[11px] font-medium text-cyan-700 dark:text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-between">
          <span>← Swipe chart horizontally to inspect →</span>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className="underline font-bold ml-2 shrink-0"
          >
            Open List
          </button>
        </div>
        <div className="w-full overflow-x-auto pb-1" style={{ WebkitOverflowScrolling: 'touch' }}>
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-auto min-w-[680px] md:min-w-0 select-none"
        >
          {/* Quadrant Highlights - Top-Left: High Value / Sweet Spot */}
          <rect
            x={padding.left}
            y={padding.top}
            width={plotWidth * 0.45}
            height={plotHeight * 0.5}
            fill="#0284c7"
            fillOpacity={isLight ? "0.1" : "0.06"}
            rx="8"
          />
          <text
            x={padding.left + 12}
            y={padding.top + 20}
            fill={isLight ? "#0369a1" : "#38bdf8"}
            fontSize="10"
            fontWeight="bold"
            letterSpacing="0.05em"
          >
            ★ SWEET SPOT (HIGH SCORE / LOW COST)
          </text>

          {/* Top-Right: Frontier Premium */}
          <text
            x={padding.left + plotWidth - 10}
            y={padding.top + 20}
            textAnchor="end"
            fill={isLight ? "#64748b" : "#94a3b8"}
            fontSize="10"
            fontWeight="bold"
          >
            FRONTIER FLAGSHIPS
          </text>

          {/* Grid Lines - Horizontal (Score) */}
          {yTicks.map((score) => {
            const y = getY(score);
            return (
              <g key={score}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={padding.left + plotWidth}
                  y2={y}
                  stroke={isLight ? "#cbd5e1" : "#334155"}
                  strokeDasharray="4 4"
                  strokeWidth="0.8"
                />
                <text
                  x={padding.left - 10}
                  y={y + 3}
                  textAnchor="end"
                  fill={isLight ? "#475569" : "#64748b"}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight={isLight ? "500" : "normal"}
                >
                  {score}{!isElo ? '%' : ''}
                </text>
              </g>
            );
          })}

          {/* Grid Lines - Vertical (Price $/1M) */}
          {xTicks.map((price) => {
            const x = getX(price);
            return (
              <g key={price}>
                <line
                  x1={x}
                  y1={padding.top}
                  x2={x}
                  y2={padding.top + plotHeight}
                  stroke={isLight ? "#cbd5e1" : "#334155"}
                  strokeDasharray="4 4"
                  strokeWidth="0.8"
                />
                <text
                  x={x}
                  y={padding.top + plotHeight + 18}
                  textAnchor="middle"
                  fill={isLight ? "#475569" : "#64748b"}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight={isLight ? "500" : "normal"}
                >
                  ${price}
                </text>
              </g>
            );
          })}

          {/* Axis Labels */}
          <text
            x={padding.left + plotWidth / 2}
            y={chartHeight - 10}
            textAnchor="middle"
            fill={isLight ? "#334155" : "#94a3b8"}
            fontSize="11"
            fontWeight="600"
          >
            Base Input Price ($/1M Tokens) → [Log Scale]
          </text>

          <text
            x={15}
            y={padding.top + plotHeight / 2}
            textAnchor="middle"
            fill={isLight ? "#334155" : "#94a3b8"}
            fontSize="11"
            fontWeight="600"
            transform={`rotate(-90, 15, ${padding.top + plotHeight / 2})`}
          >
            {metricLabel} ↑
          </text>

          {/* Data Points */}
          {visibleChartModels.map((res) => {
            const score = getScore(res) ?? minScore;
            const x = getX(res.model.pricing.inputPer1M);
            const y = getY(score);
            const isHovered = activeResult?.model.id === res.model.id;
            const provMeta = PROVIDERS[res.model.provider];

            return (
              <g
                key={res.model.id}
                className="cursor-pointer transition-transform"
                onMouseEnter={() => setHoveredResult(res)}
                onClick={() => setSelectedResult((prev) => (prev?.model.id === res.model.id ? null : res))}
                onMouseLeave={() => setHoveredResult(null)}
              >
                {/* Invisible touch hit-target for mobile taps */}
                <circle cx={x} cy={y} r={16} fill="transparent" />

                {/* Outer Glow on hover or tap */}
                {isHovered && (
                  <circle
                    cx={x}
                    cy={y}
                    r={14}
                    fill={provMeta?.logoColor || (isLight ? '#0284c7' : '#38bdf8')}
                    fillOpacity={isLight ? "0.35" : "0.25"}
                  />
                )}

                {/* Point circle */}
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 8 : 5.5}
                  fill={provMeta?.logoColor || (isLight ? '#0284c7' : '#38bdf8')}
                  stroke={isLight ? "#ffffff" : "#0f172a"}
                  strokeWidth="2"
                  className="transition-all duration-200"
                />

                {/* Label text */}
                <text
                  x={x + 8}
                  y={y - 8}
                  fill={
                    isHovered
                      ? (isLight ? '#0369a1' : '#38bdf8')
                      : (isLight ? '#1e293b' : '#cbd5e1')
                  }
                  fontSize={isHovered ? '12' : '11'}
                  fontWeight={isHovered || isLight ? 'bold' : 'normal'}
                  className="pointer-events-none transition-all"
                >
                  {res.model.name}
                </text>
              </g>
            );
          })}
        </svg>
        </div>

        {/* Live Hover / Tap Details Box */}
        {activeResult && (
          <div className="mt-3 p-3 bg-white dark:bg-slate-950/90 border border-slate-200 dark:border-slate-700 rounded-xl flex flex-wrap items-center justify-between text-xs gap-3 shadow-md">
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${PROVIDERS[activeResult.model.provider]?.badgeBg}`}>
                {PROVIDERS[activeResult.model.provider]?.badgeText}
              </span>
              <span className="font-bold text-slate-900 dark:text-white text-sm">{activeResult.model.name}</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-slate-700 dark:text-slate-300">
              <span className="flex items-center space-x-1 text-amber-600 dark:text-amber-300 font-semibold">
                <Award className="w-3.5 h-3.5" />
                <span>{metricLabel}: {getScore(activeResult)}</span>
              </span>
              <span>Input: ${activeResult.model.pricing.inputPer1M}/1M</span>
              <span>Output: ${activeResult.model.pricing.outputPer1M}/1M</span>
              <span className="text-cyan-700 dark:text-cyan-400 font-bold">
                Total Est: {formatCurrency(activeResult.totalMonthlyCost, currency)}/mo
              </span>
            </div>
          </div>
        )}

        {/* Chart Explanatory Footer */}
        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 gap-2">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-purple-500 inline-block" />
              <span><strong>Pareto Frontier:</strong> Maximum score for price</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded bg-sky-500/20 border border-sky-500/50 inline-block" />
              <span><strong>Sweet Spot:</strong> Highest value zone</span>
            </span>
          </div>
          <span>Tip: Hover or tap any circle to see full pricing & benchmarks</span>
        </div>
      </div>
      )}
    </div>
  );
};
