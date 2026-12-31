import { AIModel, CalculationConfig, CurrencyRates, ModelCostResult } from '../types/pricing';

export const CURRENCY_RATES: CurrencyRates = {
  USD: { rate: 1.0, symbol: '$' },
  EUR: { rate: 0.95, symbol: '€' },
  GBP: { rate: 0.81, symbol: '£' },
  INR: { rate: 86.5, symbol: '₹' },
  JPY: { rate: 154.0, symbol: '¥' },
};

export const DEFAULT_CONFIG: CalculationConfig = {
  inputTokensPerReq: 1000,
  outputTokensPerReq: 500,
  cachedPercentage: 30,
  monthlyRequests: 100000,
  useBatchPricing: false,
  currency: 'USD',
  enterpriseDiscountPct: 0,
  monthlyGrowthRatePct: 10,
};

/**
 * Calculate detailed cost breakdown for a single model or list of models
 */
export function calculateModelCosts(
  modelOrModels: AIModel | AIModel[],
  configPartial?: Partial<CalculationConfig>
): any {
  const config: CalculationConfig = { ...DEFAULT_CONFIG, ...(configPartial || {}) };

  if (Array.isArray(modelOrModels)) {
    return modelOrModels.map((m) => calculateSingleModelCost(m, config));
  }
  return calculateSingleModelCost(modelOrModels, config);
}

export function calculateAllModelCosts(
  models: AIModel[],
  configPartial?: Partial<CalculationConfig>
): ModelCostResult[] {
  const config: CalculationConfig = { ...DEFAULT_CONFIG, ...(configPartial || {}) };
  return models.map((m) => calculateSingleModelCost(m, config));
}

function calculateSingleModelCost(
  model: AIModel,
  config: CalculationConfig
): ModelCostResult {
  const {
    inputTokensPerReq = 1000,
    outputTokensPerReq = 500,
    cachedPercentage = 0,
    monthlyRequests = 100000,
    useBatchPricing = false,
    currency = 'USD',
    enterpriseDiscountPct = 0,
  } = config;

  const rateObj = CURRENCY_RATES[currency] || CURRENCY_RATES.USD;
  const currencyMultiplier = rateObj.rate;
  const clampedDiscount = Math.min(50, Math.max(0, enterpriseDiscountPct || 0));
  const discountFactor = 1 - clampedDiscount / 100;

  const pricing = model?.pricing || { inputPer1M: 1.0, outputPer1M: 3.0 };

  // Determine pricing rates based on batch toggle
  const baseInputPer1M =
    useBatchPricing && model?.supportsBatchApi && pricing.batchInputPer1M !== undefined
      ? pricing.batchInputPer1M
      : pricing.inputPer1M;

  const baseOutputPer1M =
    useBatchPricing && model?.supportsBatchApi && pricing.batchOutputPer1M !== undefined
      ? pricing.batchOutputPer1M
      : pricing.outputPer1M;

  // Prompt caching calculation
  const cachedRatio = model?.supportsPromptCaching ? Math.min(100, Math.max(0, cachedPercentage)) / 100 : 0;
  const regularInputTokens = inputTokensPerReq * (1 - cachedRatio);
  const cachedInputTokens = inputTokensPerReq * cachedRatio;

  const cachedInputPer1M = pricing.cachedInputPer1M ?? (baseInputPer1M * 0.5);

  // Per-request token costs in USD
  const reqInputCostUSD = (regularInputTokens / 1_000_000) * baseInputPer1M;
  const reqCachedCostUSD = (cachedInputTokens / 1_000_000) * cachedInputPer1M;
  const reqOutputCostUSD = (outputTokensPerReq / 1_000_000) * baseOutputPer1M;
  const reqTotalCostUSD = reqInputCostUSD + reqCachedCostUSD + reqOutputCostUSD;

  // Monthly totals with currency conversion and negotiated enterprise discount
  const preDiscountMonthlyTotal = reqTotalCostUSD * monthlyRequests * currencyMultiplier;
  const monthlyInputCost = reqInputCostUSD * monthlyRequests * currencyMultiplier * discountFactor;
  const monthlyCachedCost = reqCachedCostUSD * monthlyRequests * currencyMultiplier * discountFactor;
  const monthlyOutputCost = reqOutputCostUSD * monthlyRequests * currencyMultiplier * discountFactor;
  const totalMonthlyCost = preDiscountMonthlyTotal * discountFactor;
  const costPerRequest = reqTotalCostUSD * currencyMultiplier * discountFactor;
  const savingsFromEnterpriseDiscount = Math.max(0, preDiscountMonthlyTotal - totalMonthlyCost);

  // Calculate potential savings from Caching & Batch API
  const unoptimizedInputCostUSD = (inputTokensPerReq / 1_000_000) * pricing.inputPer1M;
  const unoptimizedTotalCostUSD = (unoptimizedInputCostUSD + (outputTokensPerReq / 1_000_000) * pricing.outputPer1M) * monthlyRequests;
  
  const savingsFromCaching = Math.max(0, (unoptimizedInputCostUSD * monthlyRequests - (reqInputCostUSD + reqCachedCostUSD) * monthlyRequests)) * currencyMultiplier * discountFactor;
  const savingsFromBatch = useBatchPricing && model?.supportsBatchApi
    ? Math.max(0, unoptimizedTotalCostUSD - reqTotalCostUSD * monthlyRequests) * currencyMultiplier * discountFactor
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
    savingsFromEnterpriseDiscount,
  };
}

export function formatCurrency(amount: number, currency: keyof CurrencyRates | string = 'USD'): string {
  const rateObj = (CURRENCY_RATES as Record<string, { rate: number; symbol: string }>)[currency] || CURRENCY_RATES.USD;
  const { symbol } = rateObj;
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
