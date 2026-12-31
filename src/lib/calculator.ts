import { AIModel, CalculationConfig, CurrencyRates, ModelCostResult } from '../types/pricing';

export const CURRENCY_RATES: CurrencyRates = {
  USD: { rate: 1.0, symbol: '$' },
  EUR: { rate: 0.95, symbol: '€' },
  GBP: { rate: 0.81, symbol: '£' },
  INR: { rate: 86.5, symbol: '₹' },
  JPY: { rate: 154.0, symbol: '¥' },
};

/**
 * Calculate detailed cost breakdown for an AI model given user inputs
 */
export function calculateModelCosts(
  model: AIModel,
  config: CalculationConfig
): ModelCostResult {
  const {
    inputTokensPerReq,
    outputTokensPerReq,
    cachedPercentage,
    monthlyRequests,
    useBatchPricing,
    currency,
  } = config;

  const currencyMultiplier = CURRENCY_RATES[currency].rate;

  // Determine pricing rates based on batch toggle
  const baseInputPer1M =
    useBatchPricing && model.supportsBatchApi && model.pricing.batchInputPer1M !== undefined
      ? model.pricing.batchInputPer1M
      : model.pricing.inputPer1M;

  const baseOutputPer1M =
    useBatchPricing && model.supportsBatchApi && model.pricing.batchOutputPer1M !== undefined
      ? model.pricing.batchOutputPer1M
      : model.pricing.outputPer1M;

  // Prompt caching calculation
  const cachedRatio = model.supportsPromptCaching ? Math.min(100, Math.max(0, cachedPercentage)) / 100 : 0;
  const regularInputTokens = inputTokensPerReq * (1 - cachedRatio);
  const cachedInputTokens = inputTokensPerReq * cachedRatio;

  const cachedInputPer1M = model.pricing.cachedInputPer1M ?? (baseInputPer1M * 0.5);

  // Per-request token costs in USD
  const reqInputCostUSD = (regularInputTokens / 1_000_000) * baseInputPer1M;
  const reqCachedCostUSD = (cachedInputTokens / 1_000_000) * cachedInputPer1M;
  const reqOutputCostUSD = (outputTokensPerReq / 1_000_000) * baseOutputPer1M;
  const reqTotalCostUSD = reqInputCostUSD + reqCachedCostUSD + reqOutputCostUSD;

  // Monthly totals with currency conversion
  const monthlyInputCost = reqInputCostUSD * monthlyRequests * currencyMultiplier;
  const monthlyCachedCost = reqCachedCostUSD * monthlyRequests * currencyMultiplier;
  const monthlyOutputCost = reqOutputCostUSD * monthlyRequests * currencyMultiplier;
  const totalMonthlyCost = reqTotalCostUSD * monthlyRequests * currencyMultiplier;
  const costPerRequest = reqTotalCostUSD * currencyMultiplier;

  // Calculate potential savings from Caching & Batch API
  const unoptimizedInputCostUSD = (inputTokensPerReq / 1_000_000) * model.pricing.inputPer1M;
  const unoptimizedTotalCostUSD = (unoptimizedInputCostUSD + (outputTokensPerReq / 1_000_000) * model.pricing.outputPer1M) * monthlyRequests;
  
  const savingsFromCaching = Math.max(0, (unoptimizedInputCostUSD * monthlyRequests - (reqInputCostUSD + reqCachedCostUSD) * monthlyRequests)) * currencyMultiplier;
  const savingsFromBatch = useBatchPricing && model.supportsBatchApi
    ? Math.max(0, unoptimizedTotalCostUSD - reqTotalCostUSD * monthlyRequests) * currencyMultiplier
    : 0;

  return {
    model,
    costPerRequest,
    monthlyInputCost,
    monthlyCachedCost,
    monthlyOutputCost,
    totalMonthlyCost,
    savingsFromCaching,
    savingsFromBatch,
  };
}

export function formatCurrency(amount: number, currency: keyof CurrencyRates): string {
  const { symbol } = CURRENCY_RATES[currency];
  if (amount < 0.0001 && amount > 0) {
    return `${symbol}${amount.toFixed(6)}`;
  }
  if (amount < 0.01 && amount > 0) {
    return `${symbol}${amount.toFixed(4)}`;
  }
  return `${symbol}${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}
