'use client';

import { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { CostBenchmarkChart } from '../../components/pricing-ts/CostBenchmarkChart';
import { CostBreakdownChart } from '../../components/pricing-ts/CostBreakdownChart';
import { AI_MODELS } from '../../src/data/models';
import { calculateAllModelCosts } from '../../src/lib/calculator';

export default function BenchmarksPage() {
  const [metric, setMetric] = useState('mmlu');
  const [config, setConfig] = useState({
    inputTokensPerReq: 1000,
    outputTokensPerReq: 500,
    cachedPercentage: 0,
    monthlyRequests: 100000,
    useBatchPricing: false,
    currency: 'USD',
  });

  const costResults = calculateAllModelCosts(AI_MODELS, config);

  return (
    <DashboardLayout>
      <div className="space-y-8 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold mb-2 text-white">Cost vs. Intelligence Benchmarks</h1>
          <p className="text-slate-400 text-sm max-w-3xl">
            Interactive Pareto frontier visualization comparing benchmark scores (MMLU general knowledge, LMSYS Arena Elo, HumanEval coding, GSM8K math) against total blended API cost per 1M tokens.
          </p>
        </div>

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
