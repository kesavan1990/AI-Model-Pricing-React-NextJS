'use client';

import { useState, useMemo } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { EnterpriseFilterBar } from '../../components/pricing-ts/EnterpriseFilterBar';
import { EnterpriseForecastReport } from '../../components/pricing-ts/EnterpriseForecastReport';
import { HybridRouterSimulator } from '../../components/pricing-ts/HybridRouterSimulator';
import { SelfHostedTcoCalculator } from '../../components/pricing-ts/SelfHostedTcoCalculator';
import { AI_MODELS } from '../../src/data/models';
import {
  CLOUD_LABELS,
  filterModelsByEnterprise,
  getEnterpriseMetadata,
} from '../../src/data/enterpriseMetadata';
import { calculateAllModelCosts, formatCurrency } from '../../src/lib/calculator';
import { useWorkload } from '../../context/WorkloadContext';
import { Building2, TrendingUp, GitBranch, Server, ShieldCheck } from 'lucide-react';

export default function EnterprisePage() {
  const [activeTab, setActiveTab] = useState('forecast');
  const { workload, cloudFilter, complianceFilters } = useWorkload();

  const filteredModels = useMemo(
    () => filterModelsByEnterprise(AI_MODELS, cloudFilter, complianceFilters),
    [cloudFilter, complianceFilters]
  );

  const costResults = useMemo(
    () => calculateAllModelCosts(filteredModels, workload),
    [filteredModels, workload]
  );

  const tabs = [
    { id: 'forecast', label: '12-Month FinOps & PDF Report', icon: TrendingUp },
    { id: 'router', label: 'Hybrid Model Router', icon: GitBranch },
    { id: 'tco', label: 'API vs. Self-Hosted GPU TCO', icon: Server },
    { id: 'governance', label: 'Cloud & Compliance Matrix', icon: ShieldCheck },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Page Header */}
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400">
              <Building2 className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white" style={{ color: 'var(--theme-text)' }}>
              Enterprise AI FinOps & Governance
            </h1>
          </div>
          <p className="text-sm mt-1 max-w-3xl text-slate-600 dark:text-slate-400" style={{ color: 'var(--theme-text-muted)' }}>
            Filter models by Cloud VPC availability (Bedrock, Azure, Vertex) and compliance posture (HIPAA, ZDR, EU Residency), forecast 12-month compounding spend with enterprise discounts, simulate hybrid routing, and evaluate self-hosted GPU break-even.
          </p>
        </div>

        {/* Global Synced Workload + Cloud + Compliance Bar */}
        <EnterpriseFilterBar
          totalModelsCount={AI_MODELS.length}
          filteredModelsCount={filteredModels.length}
          compact={false}
        />

        {/* Sub-Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'forecast' && (
          <EnterpriseForecastReport costResults={costResults} filteredModels={filteredModels} />
        )}

        {activeTab === 'router' && (
          <HybridRouterSimulator models={filteredModels.length > 0 ? filteredModels : AI_MODELS} />
        )}

        {activeTab === 'tco' && (
          <SelfHostedTcoCalculator models={filteredModels.length > 0 ? filteredModels : AI_MODELS} />
        )}

        {activeTab === 'governance' && (
          <div className="bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
              Enterprise Cloud VPC & Compliance Directory ({filteredModels.length} models)
            </h2>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Model</th>
                  <th className="py-2.5 px-3">Cloud Marketplaces</th>
                  <th className="py-2.5 px-3 text-center">SOC 2</th>
                  <th className="py-2.5 px-3 text-center">HIPAA</th>
                  <th className="py-2.5 px-3 text-center">ZDR</th>
                  <th className="py-2.5 px-3 text-center">EU Res.</th>
                  <th className="py-2.5 px-3 text-right">Est. Monthly</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {costResults.map((res) => {
                  const meta = getEnterpriseMetadata(res.model);
                  return (
                    <tr key={res.model.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                      <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                        {res.model.name}
                        <span className="ml-2 text-[10px] uppercase text-slate-400">{res.model.provider}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex flex-wrap gap-1">
                          {meta.clouds.map((c) => (
                            <span
                              key={c}
                              className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${CLOUD_LABELS[c].colorClass}`}
                            >
                              {CLOUD_LABELS[c].short}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center">{meta.compliance.soc2 ? '✅' : '—'}</td>
                      <td className="py-2.5 px-3 text-center">{meta.compliance.hipaa ? '✅' : '—'}</td>
                      <td className="py-2.5 px-3 text-center">{meta.compliance.zdr ? '✅' : '—'}</td>
                      <td className="py-2.5 px-3 text-center">{meta.compliance.euResidency ? '✅' : '—'}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {formatCurrency(res.totalMonthlyCost, workload.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
