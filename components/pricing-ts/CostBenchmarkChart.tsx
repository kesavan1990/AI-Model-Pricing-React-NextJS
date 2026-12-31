import React, { useState } from 'react';
import { ModelCostResult, CalculationConfig } from '../../src/types/pricing';
import { PROVIDERS } from '../../src/data/providers';
import { formatCurrency } from '../../src/lib/calculator';
import { Activity, Award, Info } from 'lucide-react';

interface CostBenchmarkChartProps {
  results: ModelCostResult[];
  currency: CalculationConfig['currency'];
}

export const CostBenchmarkChart: React.FC<CostBenchmarkChartProps> = ({ results, currency }) => {
  const [hoveredResult, setHoveredResult] = useState<ModelCostResult | null>(null);

  // Filter models that have benchmark scores
  const benchmarkModels = results.filter((r) => r.model.benchmarks?.arenaElo !== undefined);

  // SVG Chart bounds
  const minElo = 1180;
  const maxElo = 1400;
  const minCost = 0.05;
  const maxCost = 15.0; // Input price per 1M in USD for log/scale representation

  const chartWidth = 720;
  const chartHeight = 360;
  const padding = { top: 30, right: 30, bottom: 50, left: 60 };

  const plotWidth = chartWidth - padding.left - padding.right;
  const plotHeight = chartHeight - padding.top - padding.bottom;

  // Convert (Input Cost $/1M, Elo) to (x, y) coordinates (Log scale on X for wide pricing spread)
  const getX = (inputPer1M: number) => {
    const minLog = Math.log10(minCost);
    const maxLog = Math.log10(maxCost);
    const costLog = Math.log10(Math.max(minCost, Math.min(maxCost, inputPer1M)));
    return padding.left + ((costLog - minLog) / (maxLog - minLog)) * plotWidth;
  };

  const getY = (elo: number) => {
    return padding.top + plotHeight - ((elo - minElo) / (maxElo - minElo)) * plotHeight;
  };

  const xTicks = [0.1, 0.5, 1.0, 3.0, 10.0, 15.0];
  const yTicks = [1200, 1250, 1300, 1350, 1400];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <span>Cost vs. Intelligence Matrix (Price-to-Performance)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Hover over any model node to inspect its cost and LMSYS Arena Elo benchmark score.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-[11px] text-slate-400 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800">
          <Info className="w-3.5 h-3.5 text-cyan-400" />
          <span>Top-Left Quadrant = Highest Value / Sweet Spot</span>
        </div>
      </div>

      {/* Responsive SVG Chart Container */}
      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-auto min-w-[600px] select-none"
        >
          {/* Quadrant Highlights */}
          {/* Top-Left: High Value / Sweet Spot */}
          <rect
            x={padding.left}
            y={padding.top}
            width={plotWidth * 0.45}
            height={plotHeight * 0.5}
            fill="#0284c7"
            fillOpacity="0.06"
            rx="8"
          />
          <text
            x={padding.left + 12}
            y={padding.top + 20}
            fill="#38bdf8"
            fontSize="10"
            fontWeight="bold"
            letterSpacing="0.05em"
          >
            ★ SWEET SPOT (HIGH ELO / LOW COST)
          </text>

          {/* Top-Right: Frontier Premium */}
          <text
            x={padding.left + plotWidth - 10}
            y={padding.top + 20}
            textAnchor="end"
            fill="#94a3b8"
            fontSize="10"
            fontWeight="bold"
          >
            FRONTIER FLAGSHIPS
          </text>

          {/* Grid Lines - Horizontal (Elo) */}
          {yTicks.map((elo) => {
            const y = getY(elo);
            return (
              <g key={elo}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={padding.left + plotWidth}
                  y2={y}
                  stroke="#334155"
                  strokeDasharray="4 4"
                  strokeWidth="0.8"
                />
                <text
                  x={padding.left - 10}
                  y={y + 3}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {elo}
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
                  stroke="#334155"
                  strokeDasharray="4 4"
                  strokeWidth="0.8"
                />
                <text
                  x={x}
                  y={padding.top + plotHeight + 18}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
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
            fill="#94a3b8"
            fontSize="11"
            fontWeight="600"
          >
            Base Input Price ($/1M Tokens) → [Log Scale]
          </text>

          <text
            x={15}
            y={padding.top + plotHeight / 2}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontWeight="600"
            transform={`rotate(-90, 15, ${padding.top + plotHeight / 2})`}
          >
            LMSYS Arena Elo Score ↑
          </text>

          {/* Data Points */}
          {benchmarkModels.map((res) => {
            const elo = res.model.benchmarks?.arenaElo ?? 1200;
            const x = getX(res.model.pricing.inputPer1M);
            const y = getY(elo);
            const isHovered = hoveredResult?.model.id === res.model.id;
            const provMeta = PROVIDERS[res.model.provider];

            return (
              <g
                key={res.model.id}
                className="cursor-pointer transition-transform"
                onMouseEnter={() => setHoveredResult(res)}
                onMouseLeave={() => setHoveredResult(null)}
              >
                {/* Outer Glow on hover */}
                {isHovered && (
                  <circle
                    cx={x}
                    cy={y}
                    r={14}
                    fill={provMeta?.logoColor || '#38bdf8'}
                    fillOpacity="0.25"
                  />
                )}

                {/* Point circle */}
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 8 : 5.5}
                  fill={provMeta?.logoColor || '#38bdf8'}
                  stroke="#0f172a"
                  strokeWidth="2"
                  className="transition-all duration-200"
                />

                {/* Label text */}
                <text
                  x={x + 8}
                  y={y - 8}
                  fill={isHovered ? '#38bdf8' : '#cbd5e1'}
                  fontSize={isHovered ? '11' : '9.5'}
                  fontWeight={isHovered ? 'bold' : 'normal'}
                  className="pointer-events-none transition-all"
                >
                  {res.model.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Live Hover Details Box */}
        {hoveredResult && (
          <div className="mt-3 p-3 bg-slate-950/90 border border-slate-700 rounded-xl flex flex-wrap items-center justify-between text-xs gap-3">
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${PROVIDERS[hoveredResult.model.provider]?.badgeBg}`}>
                {PROVIDERS[hoveredResult.model.provider]?.badgeText}
              </span>
              <span className="font-bold text-white text-sm">{hoveredResult.model.name}</span>
            </div>

            <div className="flex items-center space-x-4 font-mono text-slate-300">
              <span className="flex items-center space-x-1 text-amber-300">
                <Award className="w-3.5 h-3.5" />
                <span>Arena Elo: {hoveredResult.model.benchmarks?.arenaElo}</span>
              </span>
              <span>Input: ${hoveredResult.model.pricing.inputPer1M}/1M</span>
              <span>Output: ${hoveredResult.model.pricing.outputPer1M}/1M</span>
              <span className="text-cyan-400 font-bold">
                Total Est: {formatCurrency(hoveredResult.totalMonthlyCost, currency)}/mo
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
