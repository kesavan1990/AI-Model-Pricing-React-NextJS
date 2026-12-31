import React, { useState, useMemo } from 'react';
import { ModelCostResult, CalculationConfig, AIModel } from '../../src/types/pricing';
import { formatCurrency, formatNumber, calculateAllModelCosts } from '../../src/lib/calculator';
import { PROVIDERS } from '../../src/data/providers';
import { AI_MODELS } from '../../src/data/models';
import { ArrowUpDown, Check, X, Search } from 'lucide-react';

interface ComparisonTableProps {
  results?: ModelCostResult[];
  costResults?: ModelCostResult[];
  models?: AIModel[];
  currency?: CalculationConfig['currency'];
}

type SortField = 'totalMonthlyCost' | 'costPerRequest' | 'arenaElo' | 'contextWindow' | 'name';

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  results,
  costResults,
  models,
  currency = 'USD',
}) => {
  const [sortField, setSortField] = useState<SortField>('totalMonthlyCost');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const effectiveResults = useMemo<ModelCostResult[]>(() => {
    if (Array.isArray(results) && results.length > 0) return results;
    if (Array.isArray(costResults) && costResults.length > 0) return costResults;
    if (Array.isArray(models) && models.length > 0) return calculateAllModelCosts(models);
    return calculateAllModelCosts(AI_MODELS);
  }, [results, costResults, models]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filteredResults = effectiveResults.filter((res) => {
    const matchesCategory = selectedCategory === 'all' || res.model.category === selectedCategory;
    const matchesSearch =
      res.model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.model.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.model.category.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const sortedResults = [...filteredResults].sort((a, b) => {
    let valA: number | string = 0;
    let valB: number | string = 0;

    if (sortField === 'totalMonthlyCost') {
      valA = a.totalMonthlyCost;
      valB = b.totalMonthlyCost;
    } else if (sortField === 'costPerRequest') {
      valA = a.costPerRequest;
      valB = b.costPerRequest;
    } else if (sortField === 'arenaElo') {
      valA = a.model.benchmarks?.arenaElo ?? 0;
      valB = b.model.benchmarks?.arenaElo ?? 0;
    } else if (sortField === 'contextWindow') {
      valA = a.model.contextWindow;
      valB = b.model.contextWindow;
    } else if (sortField === 'name') {
      valA = a.model.name;
      valB = b.model.name;
      return sortAsc ? String(valA).localeCompare(String(valB)) : String(valB).localeCompare(String(valA));
    }

    return sortAsc ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
  });

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl space-y-0 transition-colors">
      {/* Table Header & Controls */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Full Model Comparison Matrix</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
              {filteredResults.length} of {effectiveResults.length} models
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Compare all models sorted by estimated monthly total, single request cost, or benchmark scores.
          </p>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search table..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-full sm:w-44"
            />
          </div>

          {/* Category Chips */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['all', 'flagship', 'fast', 'reasoning', 'open-weights'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border capitalize transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-cyan-100 dark:bg-cyan-950 border-cyan-400 dark:border-cyan-700 text-cyan-800 dark:text-cyan-300 font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700/60 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {cat.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table Element */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3.5 px-4 font-semibold cursor-pointer" onClick={() => handleSort('name')}>
                <div className="flex items-center space-x-1 hover:text-slate-900 dark:hover:text-white">
                  <span>Model / Provider</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 font-semibold cursor-pointer" onClick={() => handleSort('contextWindow')}>
                <div className="flex items-center space-x-1 hover:text-slate-900 dark:hover:text-white">
                  <span>Context Window</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 font-semibold">Input / Output ($/1M)</th>
              <th className="py-3.5 px-4 font-semibold cursor-pointer" onClick={() => handleSort('arenaElo')}>
                <div className="flex items-center space-x-1 hover:text-slate-900 dark:hover:text-white">
                  <span>Arena Elo</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 font-semibold">Caching</th>
              <th className="py-3.5 px-4 font-semibold cursor-pointer" onClick={() => handleSort('costPerRequest')}>
                <div className="flex items-center space-x-1 hover:text-slate-900 dark:hover:text-white">
                  <span>Cost / Req</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 font-semibold cursor-pointer text-right" onClick={() => handleSort('totalMonthlyCost')}>
                <div className="flex items-center justify-end space-x-1 hover:text-slate-900 dark:hover:text-white">
                  <span>Monthly Total</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 font-mono">
            {sortedResults.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-xs text-slate-500 font-sans">
                  No models found matching your search and filter criteria.
                </td>
              </tr>
            ) : (
              sortedResults.map((res) => {
                const { model } = res;
                const provider = PROVIDERS[model.provider] || { badgeBg: 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700', badgeText: model.provider };
                return (
                  <tr key={model.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-sans font-medium text-slate-800 dark:text-slate-100">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${provider.badgeBg}`}>
                          {provider.badgeText}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white">{model.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                      {formatNumber(model.contextWindow)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                      ${model.pricing.inputPer1M.toFixed(2)} / ${model.pricing.outputPer1M.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-amber-600 dark:text-amber-300 font-semibold">
                      {model.benchmarks?.arenaElo ?? '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      {model.supportsPromptCaching ? (
                        <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center space-x-1 font-sans text-[11px] font-semibold">
                          <Check className="w-3.5 h-3.5" />
                          <span>Yes</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500 inline-flex items-center space-x-1 font-sans text-[11px]">
                          <X className="w-3.5 h-3.5" />
                          <span>No</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                      {formatCurrency(res.costPerRequest, currency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900 dark:text-white text-sm">
                      {formatCurrency(res.totalMonthlyCost, currency)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
