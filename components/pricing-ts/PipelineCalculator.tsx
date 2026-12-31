import React, { useState } from 'react';
import { AIModel, CalculationConfig } from '../../src/types/pricing';
import { formatCurrency } from '../../src/lib/calculator';
import { AI_MODELS } from '../../src/data/models';
import { Bot, Plus, Trash2, Cpu } from 'lucide-react';

export interface PipelineStep {
  id: string;
  name: string;
  modelId: string;
  inputTokens: number;
  outputTokens: number;
  cachedPercentage: number;
  callsPerRun: number;
}

interface PipelineCalculatorProps {
  models?: AIModel[];
  currency?: CalculationConfig['currency'];
}

export const PipelineCalculator: React.FC<PipelineCalculatorProps> = ({
  models = AI_MODELS,
  currency = 'USD',
}) => {
  const availableModels = (models && models.length > 0) ? models : AI_MODELS;
  const [pipelineRunsPerMonth, setPipelineRunsPerMonth] = useState<number>(50_000);
  const [steps, setSteps] = useState<PipelineStep[]>([
    {
      id: 'step-1',
      name: '1. Intent Classifier & Query Routing',
      modelId: 'gemini-2-0-flash-lite',
      inputTokens: 600,
      outputTokens: 80,
      cachedPercentage: 10,
      callsPerRun: 1,
    },
    {
      id: 'step-2',
      name: '2. Vector RAG Search & Context Assembly',
      modelId: 'gemini-2-0-flash',
      inputTokens: 8_000,
      outputTokens: 300,
      cachedPercentage: 60,
      callsPerRun: 1,
    },
    {
      id: 'step-3',
      name: '3. Deep Reasoning & Synthesis',
      modelId: 'claude-3-7-sonnet',
      inputTokens: 4_500,
      outputTokens: 1_200,
      cachedPercentage: 40,
      callsPerRun: 1,
    },
    {
      id: 'step-4',
      name: '4. Output Guardrail & Safety Validator',
      modelId: 'gpt-4o-mini',
      inputTokens: 1_500,
      outputTokens: 100,
      cachedPercentage: 20,
      callsPerRun: 1,
    },
  ]);

  const handleApplyWorkflowPreset = (preset: 'rag' | 'coding' | 'research') => {
    if (preset === 'rag') {
      setSteps([
        {
          id: 'step-1',
          name: '1. Intent Classifier & Query Routing',
          modelId: 'gemini-2-0-flash-lite',
          inputTokens: 600,
          outputTokens: 80,
          cachedPercentage: 10,
          callsPerRun: 1,
        },
        {
          id: 'step-2',
          name: '2. RAG Context Synthesis',
          modelId: 'claude-3-5-sonnet',
          inputTokens: 10_000,
          outputTokens: 600,
          cachedPercentage: 70,
          callsPerRun: 1,
        },
        {
          id: 'step-3',
          name: '3. Citation & Safety Verifier',
          modelId: 'gpt-4o-mini',
          inputTokens: 1_200,
          outputTokens: 80,
          cachedPercentage: 30,
          callsPerRun: 1,
        },
      ]);
    } else if (preset === 'coding') {
      setSteps([
        {
          id: 'step-1',
          name: '1. Repo Map & Tool Planning',
          modelId: 'claude-3-7-sonnet',
          inputTokens: 12_000,
          outputTokens: 800,
          cachedPercentage: 80,
          callsPerRun: 1,
        },
        {
          id: 'step-2',
          name: '2. Code Generation & Patching',
          modelId: 'claude-3-7-sonnet',
          inputTokens: 16_000,
          outputTokens: 2_500,
          cachedPercentage: 85,
          callsPerRun: 2,
        },
        {
          id: 'step-3',
          name: '3. Test Execution & Unit Fixer Loop',
          modelId: 'o3-mini',
          inputTokens: 6_000,
          outputTokens: 1_000,
          cachedPercentage: 50,
          callsPerRun: 2,
        },
      ]);
    } else if (preset === 'research') {
      setSteps([
        {
          id: 'step-1',
          name: '1. Multi-Angle Query Expansion',
          modelId: 'gpt-4o-mini',
          inputTokens: 1_000,
          outputTokens: 400,
          cachedPercentage: 20,
          callsPerRun: 3,
        },
        {
          id: 'step-2',
          name: '2. Document Summaries & Extraction',
          modelId: 'gemini-2-0-flash',
          inputTokens: 25_000,
          outputTokens: 1_500,
          cachedPercentage: 40,
          callsPerRun: 4,
        },
        {
          id: 'step-3',
          name: '3. Long-Form Report Synthesis',
          modelId: 'deepseek-r1',
          inputTokens: 18_000,
          outputTokens: 3_500,
          cachedPercentage: 50,
          callsPerRun: 1,
        },
      ]);
    }
  };

  const handleAddStep = () => {
    const newId = `step-${Date.now()}`;
    setSteps((prev) => [
      ...prev,
      {
        id: newId,
        name: `Step ${prev.length + 1}: Custom Agent Stage`,
        modelId: 'gemini-2-0-flash',
        inputTokens: 2000,
        outputTokens: 400,
        cachedPercentage: 25,
        callsPerRun: 1,
      },
    ]);
  };

  const handleRemoveStep = (id: string) => {
    if (steps.length <= 1) return;
    setSteps((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateStep = (id: string, updates: Partial<PipelineStep>) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  // Calculate step costs
  const stepCostCalculations = steps.map((step) => {
    const model = availableModels.find((m) => m.id === step.modelId) || availableModels[0];
    const cachedRatio = model?.supportsPromptCaching ? Math.min(100, Math.max(0, step.cachedPercentage)) / 100 : 0;
    const regularIn = step.inputTokens * (1 - cachedRatio);
    const cachedIn = step.inputTokens * cachedRatio;

    const inRate = model?.pricing?.inputPer1M ?? 1.0;
    const cachedRate = model?.pricing?.cachedInputPer1M ?? inRate * 0.5;
    const outRate = model?.pricing?.outputPer1M ?? 3.0;

    const singleCallCost =
      (regularIn / 1_000_000) * inRate +
      (cachedIn / 1_000_000) * cachedRate +
      (step.outputTokens / 1_000_000) * outRate;

    const costPerPipelineRun = singleCallCost * step.callsPerRun;
    const monthlyCost = costPerPipelineRun * pipelineRunsPerMonth;

    return {
      step,
      model,
      costPerPipelineRun,
      monthlyCost,
    };
  });

  const totalCostPerRun = stepCostCalculations.reduce((sum, item) => sum + item.costPerPipelineRun, 0);
  const totalMonthlyPipelineCost = totalCostPerRun * pipelineRunsPerMonth;

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 transition-colors">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Bot className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Multi-Step Agent & RAG Pipeline Builder</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Model chained multi-stage agent workflows with mixed models and calculate blended run costs.
          </p>
        </div>

        {/* Workflow Templates */}
        <div className="flex items-center space-x-2 flex-wrap gap-y-2">
          <span className="text-xs text-slate-600 dark:text-slate-400">Templates:</span>
          <button
            onClick={() => handleApplyWorkflowPreset('rag')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 transition"
          >
            Customer RAG
          </button>
          <button
            onClick={() => handleApplyWorkflowPreset('coding')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 transition"
          >
            Coding Copilot Loop
          </button>
          <button
            onClick={() => handleApplyWorkflowPreset('research')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 transition"
          >
            Deep Research
          </button>
        </div>
      </div>

      {/* Monthly Runs Slider */}
      <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-800 dark:text-slate-300">
            Monthly Pipeline Executions
          </label>
          <p className="text-[11px] text-slate-500">
            How many full multi-step workflow runs execute each month.
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <input
            type="range"
            min="1000"
            max="1000000"
            step="5000"
            value={pipelineRunsPerMonth}
            onChange={(e) => setPipelineRunsPerMonth(Number(e.target.value))}
            className="w-48 accent-purple-600 dark:accent-purple-400 bg-slate-200 dark:bg-slate-800 rounded-lg h-2 cursor-pointer"
          />
          <span className="font-mono font-bold text-purple-700 dark:text-purple-300 text-sm w-24 text-right">
            {pipelineRunsPerMonth.toLocaleString()} runs
          </span>
        </div>
      </div>

      {/* Steps List */}
      <div className="space-y-3">
        {stepCostCalculations.map(({ step, monthlyCost }, index) => (
          <div
            key={step.id}
            className="bg-slate-50/90 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition"
          >
            {/* Step Header & Model Selector */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800 text-[10px] font-bold flex items-center justify-center shrink-0">
                  {index + 1}
                </span>
                <input
                  type="text"
                  value={step.name}
                  onChange={(e) => handleUpdateStep(step.id, { name: e.target.value })}
                  className="bg-transparent text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-b border-cyan-500 w-full"
                />
              </div>

              {/* Model Dropdown */}
              <div className="flex items-center space-x-2">
                <Cpu className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <select
                  value={step.modelId}
                  onChange={(e) => handleUpdateStep(step.id, { modelId: e.target.value })}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  {availableModels.map((m) => (
                    <option key={m.id} value={m.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      {m.name} (${m.pricing.inputPer1M} in / ${m.pricing.outputPer1M} out)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Token & Loop Inputs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div>
                <label className="text-slate-500 block text-[10px]">Input Tokens</label>
                <input
                  type="number"
                  min="10"
                  step="100"
                  value={step.inputTokens}
                  onChange={(e) => handleUpdateStep(step.id, { inputTokens: Number(e.target.value) })}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs text-cyan-700 dark:text-cyan-300 w-24 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-500 block text-[10px]">Output Tokens</label>
                <input
                  type="number"
                  min="10"
                  step="50"
                  value={step.outputTokens}
                  onChange={(e) => handleUpdateStep(step.id, { outputTokens: Number(e.target.value) })}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs text-emerald-700 dark:text-emerald-300 w-24 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-500 block text-[10px]">Cached %</label>
                <input
                  type="number"
                  min="0"
                  max="95"
                  step="5"
                  value={step.cachedPercentage}
                  onChange={(e) => handleUpdateStep(step.id, { cachedPercentage: Number(e.target.value) })}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs text-amber-700 dark:text-amber-300 w-20 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-500 block text-[10px]">Calls / Run</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={step.callsPerRun}
                  onChange={(e) => handleUpdateStep(step.id, { callsPerRun: Math.max(1, Number(e.target.value)) })}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs text-purple-700 dark:text-purple-300 w-16 focus:outline-none"
                />
              </div>
            </div>

            {/* Step Calculated Cost & Delete */}
            <div className="flex items-center justify-between lg:justify-end space-x-4 border-t lg:border-t-0 pt-2 lg:pt-0 border-slate-200 dark:border-slate-800">
              <div className="text-right font-mono text-xs">
                <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Step Monthly Cost</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatCurrency(monthlyCost, currency)}
                </span>
              </div>

              {steps.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveStep(step.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition rounded-lg hover:bg-slate-200 dark:hover:bg-slate-900"
                  title="Remove Step"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Step Button */}
      <button
        type="button"
        onClick={handleAddStep}
        className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-300 flex items-center justify-center space-x-2 text-xs font-semibold transition"
      >
        <Plus className="w-4 h-4" />
        <span>Add Workflow Step / Model Node</span>
      </button>

      {/* Pipeline Summary Totals Banner */}
      <div className="bg-gradient-to-r from-purple-100 via-slate-50 to-indigo-100 dark:from-purple-950/60 dark:via-slate-900 dark:to-indigo-950/60 border border-purple-200 dark:border-purple-800/80 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs text-purple-800 dark:text-purple-300 font-semibold block">Total Pipeline Workflow Economics</span>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Blended cost across all {steps.length} sequential execution stages.
          </p>
        </div>

        <div className="flex items-center space-x-6 font-mono text-right">
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase">Cost / Pipeline Run</span>
            <span className="text-lg font-bold text-slate-900 dark:text-white">
              {formatCurrency(totalCostPerRun, currency)}
            </span>
          </div>

          <div className="border-l border-purple-300 dark:border-purple-800/80 pl-6">
            <span className="text-[10px] text-purple-700 dark:text-purple-300 block uppercase font-semibold">Monthly Pipeline Budget</span>
            <span className="text-2xl font-black text-purple-800 dark:text-purple-300">
              {formatCurrency(totalMonthlyPipelineCost, currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
