import { ProviderKey, ProviderMeta } from '../types/pricing';

export const PROVIDERS: Record<ProviderKey, ProviderMeta> = {
  openai: {
    name: 'OpenAI',
    logoColor: '#10a37f',
    badgeBg: 'bg-emerald-950/60 border-emerald-800 text-emerald-300',
    badgeText: 'OpenAI',
  },
  anthropic: {
    name: 'Anthropic',
    logoColor: '#d97706',
    badgeBg: 'bg-amber-950/60 border-amber-800 text-amber-300',
    badgeText: 'Anthropic',
  },
  google: {
    name: 'Google Gemini',
    logoColor: '#3b82f6',
    badgeBg: 'bg-blue-950/60 border-blue-800 text-blue-300',
    badgeText: 'Google',
  },
  deepseek: {
    name: 'DeepSeek',
    logoColor: '#6366f1',
    badgeBg: 'bg-indigo-950/60 border-indigo-800 text-indigo-300',
    badgeText: 'DeepSeek',
  },
  meta: {
    name: 'Meta (Llama 3.3)',
    logoColor: '#0ea5e9',
    badgeBg: 'bg-cyan-950/60 border-cyan-800 text-cyan-300',
    badgeText: 'Meta / Open',
  },
  mistral: {
    name: 'Mistral AI',
    logoColor: '#f97316',
    badgeBg: 'bg-orange-950/60 border-orange-800 text-orange-300',
    badgeText: 'Mistral',
  },
  xai: {
    name: 'xAI',
    logoColor: '#e11d48',
    badgeBg: 'bg-rose-950/60 border-rose-800 text-rose-300',
    badgeText: 'xAI',
  },
  groq: {
    name: 'Groq (LPU)',
    logoColor: '#14b8a6',
    badgeBg: 'bg-teal-950/60 border-teal-800 text-teal-300',
    badgeText: 'Groq',
  },
  cohere: {
    name: 'Cohere',
    logoColor: '#a855f7',
    badgeBg: 'bg-purple-950/60 border-purple-800 text-purple-300',
    badgeText: 'Cohere',
  },
};
