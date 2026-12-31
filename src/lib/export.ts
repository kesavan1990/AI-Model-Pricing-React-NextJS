import { CalculationConfig, ModelCostResult } from '../types/pricing';

/**
 * Encodes calculation parameters into URL search params
 */
export function encodeConfigToURL(config: CalculationConfig): string {
  const params = new URLSearchParams();
  params.set('in', config.inputTokensPerReq.toString());
  params.set('out', config.outputTokensPerReq.toString());
  params.set('cache', config.cachedPercentage.toString());
  params.set('reqs', config.monthlyRequests.toString());
  params.set('batch', config.useBatchPricing ? '1' : '0');
  params.set('cur', config.currency);
  return params.toString();
}

const ALLOWED_CURRENCIES: ReadonlySet<string> = new Set(['USD', 'EUR', 'GBP', 'INR', 'JPY']);

function sanitizeCsvCell(value: unknown): string {
  const s = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Decodes URL search parameters into CalculationConfig if present
 */
export function decodeConfigFromURL(search: string, fallback: CalculationConfig): CalculationConfig {
  if (!search) return fallback;
  try {
    const params = new URLSearchParams(search);
    const rawCur = String(params.get('cur') || '').toUpperCase();
    const safeCurrency = ALLOWED_CURRENCIES.has(rawCur)
      ? (rawCur as CalculationConfig['currency'])
      : fallback.currency;
    return {
      inputTokensPerReq: params.has('in') ? Math.max(10, Number(params.get('in')) || fallback.inputTokensPerReq) : fallback.inputTokensPerReq,
      outputTokensPerReq: params.has('out') ? Math.max(10, Number(params.get('out')) || fallback.outputTokensPerReq) : fallback.outputTokensPerReq,
      cachedPercentage: params.has('cache') ? Math.min(100, Math.max(0, Number(params.get('cache')) || 0)) : fallback.cachedPercentage,
      monthlyRequests: params.has('reqs') ? Math.max(100, Number(params.get('reqs')) || fallback.monthlyRequests) : fallback.monthlyRequests,
      useBatchPricing: params.get('batch') === '1',
      currency: safeCurrency,
    };
  } catch {
    return fallback;
  }
}

/**
 * Exports model cost calculations as a CSV file
 */
export function exportResultsToCSV(results: ModelCostResult[], config: CalculationConfig): void {
  const headers = [
    'Model Name',
    'Provider',
    'Category',
    'Input Rate ($/1M)',
    'Output Rate ($/1M)',
    'Cached Input Rate ($/1M)',
    'Supports Prompt Caching',
    'Supports Batch API',
    'Context Window (Tokens)',
    'Arena Elo',
    `Cost Per Request (${config.currency})`,
    `Monthly Input Cost (${config.currency})`,
    `Monthly Cached Input Cost (${config.currency})`,
    `Monthly Output Cost (${config.currency})`,
    `Total Monthly Cost (${config.currency})`,
    `Monthly Caching Savings (${config.currency})`,
    `Monthly Batch API Savings (${config.currency})`,
  ];

  const rows = results.map((r) => [
    sanitizeCsvCell(r.model.name),
    sanitizeCsvCell(r.model.provider),
    sanitizeCsvCell(r.model.category),
    r.model.pricing.inputPer1M.toFixed(4),
    r.model.pricing.outputPer1M.toFixed(4),
    (r.model.pricing.cachedInputPer1M ?? r.model.pricing.inputPer1M * 0.5).toFixed(4),
    r.model.supportsPromptCaching ? 'Yes' : 'No',
    r.model.supportsBatchApi ? 'Yes' : 'No',
    r.model.contextWindow,
    r.model.benchmarks?.arenaElo ?? 'N/A',
    r.costPerRequest.toFixed(6),
    r.monthlyInputCost.toFixed(2),
    r.monthlyCachedCost.toFixed(2),
    r.monthlyOutputCost.toFixed(2),
    r.totalMonthlyCost.toFixed(2),
    r.savingsFromCaching.toFixed(2),
    r.savingsFromBatch.toFixed(2),
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `ai-model-pricing-report-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
