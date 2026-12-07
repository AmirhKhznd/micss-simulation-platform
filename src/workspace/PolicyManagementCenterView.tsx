import React, { useState } from 'react';
import { FolderDown, RotateCcw, Save } from 'lucide-react';
import { useMicss } from '../state/MicssContext';
import { BASELINE_SCENARIO } from '../data/adv200Baseline';
import { formatCurrency } from '../utils/calculations';
import { FidelityNote } from '../components/common/FidelityNote';

export const PolicyManagementCenterView: React.FC = () => {
  const {
    activeScenario,
    navigateToViewScreen,
    resetPoliciesToScenarioBaseline,
    setActiveModal,
    policyPresets,
    loadPolicyPreset,
  } = useMicss();

  const [category, setCategory] = useState<'all' | 'marketing' | 'production' | 'purchasing'>('all');

  const baselineProd = BASELINE_SCENARIO.productionPolicies;
  const currentProd = activeScenario.productionPolicies;

  const changedCount =
    activeScenario.products.filter((p) => {
      const bp = BASELINE_SCENARIO.products.find((x) => x.id === p.id)!;
      return (
        p.qlt !== bp.qlt ||
        p.price !== bp.price ||
        p.safetyStock !== bp.safetyStock ||
        p.redLineTime !== bp.redLineTime
      );
    }).length +
    (currentProd.materialReleaseMode !== baselineProd.materialReleaseMode ? 1 : 0) +
    (currentProd.minProductionBatch !== baselineProd.minProductionBatch ? 1 : 0) +
    (currentProd.redLineLevelPolicyEnabled !== baselineProd.redLineLevelPolicyEnabled ? 1 : 0) +
    activeScenario.materials.filter((m) => {
      const bm = BASELINE_SCENARIO.materials.find((x) => x.id === m.id)!;
      return m.maxLevel !== bm.maxLevel || m.orderLevel !== bm.orderLevel || m.redLineLevel !== bm.redLineLevel;
    }).length;

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-slate-900">Policy Management Center</h2>
              {changedCount > 0 && (
                <span className="text-xs font-semibold text-amber-700">
                  · {changedCount} modified from adv200.mcb defaults
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Unified overview of Marketing, Production, and Purchasing policies (Finance has no policy controls in MICSS)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveModal({ type: 'savePolicies' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
            >
              <Save className="w-3.5 h-3.5" />
              Save Configuration
            </button>
            <button
              type="button"
              onClick={() => setActiveModal({ type: 'loadPolicies' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
            >
              <FolderDown className="w-3.5 h-3.5" />
              Load Configuration
            </button>
            <button
              type="button"
              onClick={resetPoliciesToScenarioBaseline}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Defaults
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md w-fit">
          {(
            [
              { id: 'all', label: 'All Policies' },
              { id: 'marketing', label: 'Marketing' },
              { id: 'production', label: 'Production' },
              { id: 'purchasing', label: 'Purchasing' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCategory(t.id)}
              className={`px-3 py-1 text-xs font-medium rounded ${
                category === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {(category === 'all' || category === 'marketing') && (
          <section className="border border-slate-200 rounded-md p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-900">Marketing Policies — Product Parameters</h3>
              <button
                type="button"
                onClick={() => navigateToViewScreen('marketing', 'productParameters')}
                className="text-xs font-medium text-sky-700 hover:text-sky-900"
              >
                Edit in Marketing View
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1.5 px-2 font-semibold">Product</th>
                    <th className="py-1.5 px-2 font-semibold text-right">QLT (Days)</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Price</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Safety Stock</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Red Line Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeScenario.products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-1.5 px-2 font-semibold">{p.id}</td>
                      <td className="py-1.5 px-2 font-mono-num text-right">{p.qlt}</td>
                      <td className="py-1.5 px-2 font-mono-num text-right">{formatCurrency(p.price)}</td>
                      <td className="py-1.5 px-2 font-mono-num text-right">{p.safetyStock}</td>
                      <td className="py-1.5 px-2 font-mono-num text-right">{p.redLineTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {(category === 'all' || category === 'production') && (
          <section className="border border-slate-200 rounded-md p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-900">Production Policies Summary</h3>
              <button
                type="button"
                onClick={() => navigateToViewScreen('production', 'machinePolicy')}
                className="text-xs font-medium text-sky-700 hover:text-sky-900"
              >
                Edit in Production View
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-slate-500">Raw Material Release</div>
                <div className="font-semibold text-slate-900 mt-0.5">{currentProd.materialReleaseMode}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-slate-500">Planning Frequency</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {currentProd.planningFrequency === 'Fixed interval'
                    ? `Every ${currentProd.fixedIntervalDays} days`
                    : `Weekly (${currentProd.weeklyDay})`}
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-slate-500">Minimum Production Batch</div>
                <div className="font-mono-num font-semibold text-slate-900 mt-0.5">{currentProd.minProductionBatch} units</div>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-slate-500">Red-Line Level Policy</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {currentProd.redLineLevelPolicyEnabled ? 'Enabled (Expedite)' : 'Disabled'}
                </div>
              </div>
            </div>
          </section>
        )}

        {(category === 'all' || category === 'purchasing') && (
          <section className="border border-slate-200 rounded-md p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-900">Purchasing Policies — Material Parameters</h3>
              <button
                type="button"
                onClick={() => navigateToViewScreen('purchasing', 'materialParameters')}
                className="text-xs font-medium text-sky-700 hover:text-sky-900"
              >
                Edit in Purchasing View
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1.5 px-2 font-semibold">Material</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Max Level</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Order Level</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Red Line Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeScenario.materials.map((m) => (
                    <tr key={m.id}>
                      <td className="py-1.5 px-2 font-semibold">{m.id}</td>
                      <td className="py-1.5 px-2 font-mono-num text-right">{m.maxLevel}</td>
                      <td className="py-1.5 px-2 font-mono-num text-right">{m.orderLevel}</td>
                      <td className="py-1.5 px-2 font-mono-num text-right">{m.redLineLevel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {policyPresets.length > 0 && (
          <section className="border border-slate-200 rounded-md p-4 space-y-2">
            <h3 className="text-xs font-semibold text-slate-800">Saved Local Policy Presets</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {policyPresets.map((pr) => (
                <div key={pr.id} className="p-2.5 border border-slate-200 rounded flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{pr.name}</div>
                    <div className="text-slate-500">{pr.createdAt}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadPolicyPreset(pr.id)}
                    className="px-2.5 py-1 bg-sky-700 text-white rounded font-medium hover:bg-sky-800"
                  >
                    Apply
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <FidelityNote
          tag="enhanced"
          text="This unified Policy Management Center complements the original view-specific Policies menus without altering them."
        />
      </div>
    </div>
  );
};
