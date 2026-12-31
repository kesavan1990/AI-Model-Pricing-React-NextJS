import React from 'react';
import { AIModel } from '../../src/types/pricing';
import { PROVIDERS } from '../../src/data/providers';
import { Sparkles, Layers } from 'lucide-react';

interface ModelSelectorProps {
  models: AIModel[];
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
}

export const ModelSelectorDropdown: React.FC<ModelSelectorProps> = ({
  models,
  selectedModelId,
  onSelectModel,
}) => {
  // Group models by provider for clean optgroup representation
  const providerGroups = models.reduce((acc, model) => {
    const provKey = model.provider;
    if (!acc[provKey]) {
      acc[provKey] = [];
    }
    acc[provKey].push(model);
    return acc;
  }, {} as Record<string, AIModel[]>);

  const popularQuickPicks = [
    'claude-3-7-sonnet',
    'gemini-2-0-flash',
    'gpt-4o',
    'deepseek-r1',
    'deepseek-v3',
    'o3-mini',
    'llama-3-3-70b-groq',
  ];

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Model Deep-Dive Inspector</h2>
        </div>
        <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">
          All {models.length} Models Available
        </span>
      </div>

      {/* Robust Categorized Native Selector */}
      <div className="space-y-2">
        <label htmlFor="model-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Select AI Model from Dropdown:
        </label>
        <div className="relative">
          <select
            id="model-select"
            value={selectedModelId}
            onChange={(e) => onSelectModel(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 hover:border-cyan-500 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-900 dark:text-white shadow-inner focus:outline-none focus:ring-2 focus:ring-cyan-500 transition cursor-pointer"
          >
            {Object.entries(providerGroups).map(([providerKey, groupModels]) => {
              const providerMeta = PROVIDERS[providerKey as keyof typeof PROVIDERS];
              return (
                <optgroup
                  key={providerKey}
                  label={`── ${providerMeta?.name || providerKey.toUpperCase()} ──`}
                  className="bg-slate-200 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-semibold"
                >
                  {(groupModels as AIModel[]).map((m) => (
                    <option key={m.id} value={m.id} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white py-1">
                      {m.name} — (${m.pricing.inputPer1M.toFixed(2)} in / ${m.pricing.outputPer1M.toFixed(2)} out)
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </div>
      </div>

      {/* Quick Pick Chips */}
      <div className="pt-2 flex items-center space-x-2 overflow-x-auto pb-1">
        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium shrink-0 flex items-center space-x-1">
          <Sparkles className="w-3 h-3 text-amber-500 dark:text-amber-400" />
          <span>Quick Picks:</span>
        </span>
        {popularQuickPicks.map((id) => {
          const m = models.find((mod) => mod.id === id);
          if (!m) return null;
          const isSelected = selectedModelId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectModel(id)}
              className={`text-xs px-2.5 py-1 rounded-lg border whitespace-nowrap transition ${
                isSelected
                  ? 'bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 border-cyan-400 dark:border-cyan-700 font-bold shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border-slate-300 dark:border-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {m.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
