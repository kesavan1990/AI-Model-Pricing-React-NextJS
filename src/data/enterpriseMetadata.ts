import { AIModel, CloudPlatform, ComplianceFlags, EnterpriseMetadata, ProviderKey } from '../types/pricing';

export const CLOUD_LABELS: Record<CloudPlatform, { label: string; short: string; colorClass: string }> = {
  'aws-bedrock': {
    label: 'AWS Bedrock',
    short: 'Bedrock',
    colorClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  'azure-foundry': {
    label: 'Azure AI Foundry',
    short: 'Azure',
    colorClass: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30',
  },
  'google-vertex': {
    label: 'Google Vertex AI',
    short: 'Vertex AI',
    colorClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  direct: {
    label: 'Direct Provider API',
    short: 'Direct API',
    colorClass: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30',
  },
};

export const COMPLIANCE_LABELS: Record<keyof ComplianceFlags, { label: string; description: string }> = {
  soc2: { label: 'SOC 2 Type II', description: 'Audited enterprise security & availability controls' },
  hipaa: { label: 'HIPAA BAA', description: 'Eligible for Protected Health Information under a Business Associate Agreement' },
  zdr: { label: 'Zero Data Retention', description: 'Prompts & completions are not stored or used for model training' },
  euResidency: { label: 'EU Data Residency', description: 'Supports in-region EU/GDPR inference processing' },
};

const PROVIDER_DEFAULTS: Record<ProviderKey, EnterpriseMetadata> = {
  google: {
    clouds: ['google-vertex', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
    isOpenWeights: false,
  },
  anthropic: {
    clouds: ['aws-bedrock', 'google-vertex', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
    isOpenWeights: false,
  },
  openai: {
    clouds: ['azure-foundry', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
    isOpenWeights: false,
  },
  mistral: {
    clouds: ['aws-bedrock', 'azure-foundry', 'google-vertex', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
    isOpenWeights: true,
    recommendedGpu: '4x H100 (80GB)',
  },
  meta: {
    clouds: ['aws-bedrock', 'azure-foundry', 'google-vertex'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
    isOpenWeights: true,
    recommendedGpu: '2x H100 (80GB)',
  },
  deepseek: {
    clouds: ['aws-bedrock', 'azure-foundry', 'direct'],
    compliance: { soc2: true, hipaa: false, zdr: true, euResidency: false },
    isOpenWeights: true,
    recommendedGpu: '8x H100 (80GB)',
  },
  cohere: {
    clouds: ['aws-bedrock', 'azure-foundry', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
    isOpenWeights: true,
    recommendedGpu: '4x H100 (80GB)',
  },
  groq: {
    clouds: ['direct'],
    compliance: { soc2: true, hipaa: false, zdr: true, euResidency: false },
    isOpenWeights: true,
    recommendedGpu: '2x H100 (80GB)',
  },
  xai: {
    clouds: ['direct'],
    compliance: { soc2: true, hipaa: false, zdr: false, euResidency: false },
    isOpenWeights: false,
  },
};

const MODEL_OVERRIDES: Record<string, Partial<EnterpriseMetadata>> = {
  'deepseek-r1': {
    clouds: ['aws-bedrock', 'azure-foundry', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true }, // via Bedrock/Azure VPC
    isOpenWeights: true,
    recommendedGpu: '8x H100 (80GB)',
  },
  'deepseek-v3': {
    clouds: ['aws-bedrock', 'azure-foundry', 'direct'],
    compliance: { soc2: true, hipaa: false, zdr: true, euResidency: false },
    isOpenWeights: true,
    recommendedGpu: '8x H100 (80GB)',
  },
  'llama-3-3-70b': {
    clouds: ['aws-bedrock', 'azure-foundry', 'google-vertex', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
    isOpenWeights: true,
    recommendedGpu: '2x H100 (80GB)',
  },
  'claude-3-7-sonnet': {
    clouds: ['aws-bedrock', 'google-vertex', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
  },
  'claude-3-5-sonnet': {
    clouds: ['aws-bedrock', 'google-vertex', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
  },
  'claude-3-5-haiku': {
    clouds: ['aws-bedrock', 'google-vertex', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
  },
  'gpt-4o': {
    clouds: ['azure-foundry', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
  },
  'gpt-4o-mini': {
    clouds: ['azure-foundry', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
  },
  'gemini-2-0-flash': {
    clouds: ['google-vertex', 'direct'],
    compliance: { soc2: true, hipaa: true, zdr: true, euResidency: true },
  },
};

export function getEnterpriseMetadata(model: AIModel): EnterpriseMetadata {
  const providerBase = PROVIDER_DEFAULTS[model.provider] || {
    clouds: ['direct'],
    compliance: { soc2: true, hipaa: false, zdr: false, euResidency: false },
    isOpenWeights: model.category === 'open-weights',
  };
  const override = MODEL_OVERRIDES[model.id] || {};
  return {
    clouds: override.clouds || providerBase.clouds,
    compliance: {
      ...providerBase.compliance,
      ...(override.compliance || {}),
    },
    isOpenWeights: override.isOpenWeights ?? (model.category === 'open-weights' || providerBase.isOpenWeights),
    recommendedGpu: override.recommendedGpu || providerBase.recommendedGpu,
  };
}

export function filterModelsByEnterprise(
  models: AIModel[],
  cloudFilter: string = 'all',
  complianceFilters: Partial<ComplianceFlags> = {}
): AIModel[] {
  return models.filter((model) => {
    const meta = getEnterpriseMetadata(model);
    if (cloudFilter && cloudFilter !== 'all') {
      if (!meta.clouds.includes(cloudFilter as CloudPlatform)) return false;
    }
    if (complianceFilters.soc2 && !meta.compliance.soc2) return false;
    if (complianceFilters.hipaa && !meta.compliance.hipaa) return false;
    if (complianceFilters.zdr && !meta.compliance.zdr) return false;
    if (complianceFilters.euResidency && !meta.compliance.euResidency) return false;
    return true;
  });
}
