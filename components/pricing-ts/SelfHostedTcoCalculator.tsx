'use client';

import React, { useMemo, useState } from 'react';
import { Server, Cpu, Scale, CheckCircle2 } from 'lucide-react';
import { AIModel } from '../../src/types/pricing';
import { calculateModelCosts, CURRENCY_RATES, formatCurrency } from '../../src/lib/calculator';
import { getEnterpriseMetadata } from '../../src/data/enterpriseMetadata';
import { useWorkload } from '../../context/WorkloadContext';

interface SelfHostedTcoCalculatorProps {
  models: AIModel[];
}

const GPU_PRESETS = [
  { id: '1x-l40s', label: '1× NVIDIA L40S (48GB)', hourlyUsd: 1.45, maxTokPerSec: 65, note: '7B–32B quantized' },
  { id: '1x-a100', label: '1× NVIDIA A100 (80GB)', hourlyUsd: 2.20, maxTokPerSec: 85, note: 'Up to 70B FP8' },
  { id: '2x-h100', label: '2× NVIDIA H100 (160GB)', hourlyUsd: 6.50, maxTokPerSec: 190, note: 'Llama 3.3 70B FP16' },
  { id: '4x-h100', label: '4× NVIDIA H100 (320GB)', hourlyUsd: 13.00, maxTokPerSec: 340, note: 'Mistral Large / 123B' },
  { id: '8x-h100', label: '8× NVIDIA H100 Node (640GB)', hourlyUsd: 26.00, maxTokPerSec: 620, note: 'DeepSeek R1 / V3 671B' },
];

export const SelfHostedTcoCalculator: React.FC<SelfHostedTcoCalculatorProps> = ({ models }) => {
  const { workload } = useWorkload();

  const openWeightsModels = useMemo(() => {
    const filtered = models.filter((m) => getEnterpriseMetadata(m).isOpenWeights);
    return filtered.length > 0 ? filtered : models;
  }, [models]);

  const [selectedModelId, setSelectedModelId] = useState<string>(openWeightsModels[0]?.id || '');
  const [gpuPresetId, setGpuPresetId] = useState<string>('2x-h100');
  const [hourlyRateUsd, setHourlyRateUsd] = useState<number>(6.5);
  const [replicas, setReplicas] = useState<number>(1);
  const [uptimeHoursPerMonth, setUptimeHoursPerMonth] = useState<number>(730); // 24/7
  const [opsOverheadUsd, setOpsOverheadUsd] = useState<number>(1500);

  const selectedModel = openWeightsModels.find((m) => m.id === selectedModelId) || openWeightsModels[0];

  const handleSelectGpu = (id: string) => {
    setGpuPresetId(id);
    const found = GPU_PRESETS.find((g) => g.id === id);
    if (found) setHourlyRateUsd(found.hourlyUsd);
  };

  const tco = useMemo(() => {
    if (!selectedModel) return null;
    const rateMult = CURRENCY_RATES[workload.currency]?.rate || 1.0;

    const apiResult = calculateModelCosts(selectedModel, workload);
    const apiMonthlyCost = apiResult.totalMonthlyCost;

    const gpuInfraUsd = hourlyRateUsd * uptimeHoursPerMonth * replicas;
    const selfHostedMonthly = (gpuInfraUsd + opsOverheadUsd) * rateMult;

    const costPerReq = apiResult.costPerRequest;
    const breakEvenRequests = costPerReq > 0 ? Math.ceil(selfHostedMonthly / costPerReq) : 0;

    const diff = apiMonthlyCost - selfHostedMonthly;
    const winner = diff > 0 ? 'self-hosted' : 'api';

    return {
      apiMonthlyCost,
      gpuInfraMonthly: gpuInfraUsd * rateMult,
      opsMonthly: opsOverheadUsd * rateMult,
      selfHostedMonthly,
      breakEvenRequests,
      monthlyDelta: Math.abs(diff),
      annualDelta: Math.abs(diff) * 12,
      winner,
    };
  }, [selectedModel, workload, hourlyRateUsd, uptimeHoursPerMonth, replicas, opsOverheadUsd]);

  if (!tco || !selectedModel) return null;

  const maxBar = Math.max(tco.apiMonthlyCost, tco.selfHostedMonthly, 1);

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Server className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>Serverless API vs. Self-Hosted GPU TCO Calculator</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Determine the exact request volume break-even point where dedicated cloud GPUs (vLLM / TGI / TensorRT-LLM) beat per-token serverless APIs.
          </p>
        </div>

        <span
          className={`self-start sm:self-auto inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
            tco.winner === 'self-hosted'
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
              : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {tco.winner === 'self-hosted'
              ? `Self-Hosting Saves ${formatCurrency(tco.monthlyDelta, workload.currency)}/mo`
              : `Serverless API Saves ${formatCurrency(tco.monthlyDelta, workload.currency)}/mo`}
          </span>
        </span>
      </div>

      {/* Config Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Open-Weights Model
          </label>
          <select
            value={selectedModel.id}
            onChange={(e) => setSelectedModelId(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold"
          >
            {openWeightsModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 flex items-center space-x-1">
            <Cpu className="w-3 h-3" />
            <span>GPU Cluster Preset</span>
          </label>
          <select
            value={gpuPresetId}
            onChange={(e) => handleSelectGpu(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold"
          >
            {GPU_PRESETS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
            GPU Hourly Rate (USD)
          </label>
          <input
            type="number"
            min={0.5}
            step={0.25}
            value={hourlyRateUsd}
            onChange={(e) => setHourlyRateUsd(Math.max(0.1, Number(e.target.value) || 0))}
            className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Replicas / Hours per Mo
          </label>
          <div className="flex space-x-1.5">
            <input
              type="number"
              min={1}
              max={64}
              value={replicas}
              onChange={(e) => setReplicas(Math.max(1, Number(e.target.value) || 1))}
              className="w-16 px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs"
              title="Number of GPU replicas (e.g., 2 for High Availability)"
            />
            <input
              type="number"
              min={10}
              max={744}
              value={uptimeHoursPerMonth}
              onChange={(e) => setUptimeHoursPerMonth(Math.min(744, Math.max(1, Number(e.target.value) || 730)))}
              className="flex-1 px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs"
              title="Hours per month (730 = 24/7)"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
            MLOps Overhead (USD/mo)
          </label>
          <input
            type="number"
            min={0}
            step={250}
            value={opsOverheadUsd}
            onChange={(e) => setOpsOverheadUsd(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs"
          />
        </div>
      </div>

      {/* Comparison Bars & Break-Even Callout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
        <div className="lg:col-span-2 space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Serverless API ({selectedModel.name})
              </span>
              <span className="font-mono font-bold text-cyan-700 dark:text-cyan-400">
                {formatCurrency(tco.apiMonthlyCost, workload.currency)}/mo
              </span>
            </div>
            <div className="w-full h-4 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800">
              <div
                style={{ width: `${Math.max(4, (tco.apiMonthlyCost / maxBar) * 100)}%` }}
                className="h-full bg-cyan-500 rounded-full transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Self-Hosted ({replicas}× {GPU_PRESETS.find((g) => g.id === gpuPresetId)?.label} + MLOps)
              </span>
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(tco.selfHostedMonthly, workload.currency)}/mo
              </span>
            </div>
            <div className="w-full h-4 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800 flex">
              <div
                style={{ width: `${Math.max(3, (tco.gpuInfraMonthly / maxBar) * 100)}%` }}
                className="h-full bg-emerald-500 transition-all"
                title={`GPU Compute: ${formatCurrency(tco.gpuInfraMonthly, workload.currency)}/mo`}
              />
              <div
                style={{ width: `${(tco.opsMonthly / maxBar) * 100}%` }}
                className="h-full bg-amber-500 transition-all"
                title={`MLOps & Infra Overhead: ${formatCurrency(tco.opsMonthly, workload.currency)}/mo`}
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center space-x-1.5 text-[11px] font-bold uppercase text-slate-600 dark:text-slate-400">
            <Scale className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>Break-Even Threshold</span>
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 dark:text-white">
            {tco.breakEvenRequests.toLocaleString()}{' '}
            <span className="text-xs font-normal text-slate-500">reqs/mo</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Below this volume, pay-as-you-go APIs are cheaper. Above this volume, dedicated GPUs yield{' '}
            <strong>{formatCurrency(tco.annualDelta, workload.currency)}/yr</strong> in savings.
          </p>
        </div>
      </div>
    </div>
  );
};
