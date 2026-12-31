/**
 * Supported AI / LLM Providers
 */
export type ProviderKey =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'deepseek'
  | 'meta'
  | 'mistral'
  | 'xai'
  | 'groq'
  | 'cohere';

export interface ProviderMeta {
  name: string;
  logoColor: string;
  badgeBg: string;
  badgeText: string;
}

export type Modality = 'text' | 'image' | 'audio' | 'video' | 'embedding';

export type ModelCategory = 'flagship' | 'fast' | 'reasoning' | 'open-weights' | 'embedding';

/**
 * Standard token pricing rates (normalized in USD per 1 Million tokens)
 */
export interface PricingTier {
  /** Cost per 1M input tokens ($) */
  inputPer1M: number;
  /** Cost per 1M output tokens ($) */
  outputPer1M: number;
  /** Cost per 1M cached input tokens ($) if supported */
  cachedInputPer1M?: number;
  /** Cost per 1M batch input tokens ($) if supported */
  batchInputPer1M?: number;
  /** Cost per 1M batch output tokens ($) if supported */
  batchOutputPer1M?: number;
}

export interface BenchmarkScores {
  arenaElo?: number;
  mmlu?: number;
  humanEval?: number;
  gsm8k?: number;
}

/**
 * Full AI Model Specification
 */
export interface AIModel {
  id: string;
  name: string;
  provider: ProviderKey;
  category: ModelCategory;
  description: string;
  contextWindow: number;
  maxOutputTokens: number;
  pricing: PricingTier;
  benchmarks?: BenchmarkScores;
  modalities: Modality[];
  supportsPromptCaching: boolean;
  supportsBatchApi: boolean;
  supportsReasoningEffort?: boolean;
  releaseDate?: string;
  isPopular?: boolean;
}

export type CloudPlatform = 'aws-bedrock' | 'azure-foundry' | 'google-vertex' | 'direct';

export interface ComplianceFlags {
  soc2: boolean;
  hipaa: boolean;
  zdr: boolean;
  euResidency: boolean;
}

export interface EnterpriseMetadata {
  clouds: CloudPlatform[];
  compliance: ComplianceFlags;
  isOpenWeights?: boolean;
  recommendedGpu?: string;
}

/**
 * Parameters for calculation
 */
export interface CalculationConfig {
  inputTokensPerReq: number;
  outputTokensPerReq: number;
  cachedPercentage: number; // 0 to 100%
  monthlyRequests: number;
  useBatchPricing: boolean;
  currency: 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY';
  enterpriseDiscountPct?: number; // 0 to 50%
  monthlyGrowthRatePct?: number; // 0 to 50% MoM
}

/**
 * Calculated result breakdown
 */
export interface ModelCostResult {
  model: AIModel;
  costPerRequest: number;
  monthlyInputCost: number;
  monthlyCachedCost: number;
  monthlyOutputCost: number;
  totalMonthlyCost: number;
  savingsFromCaching: number;
  savingsFromBatch: number;
  savingsFromEnterpriseDiscount?: number;
}

export type CurrencyRates = Record<'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY', { rate: number; symbol: string }>;
