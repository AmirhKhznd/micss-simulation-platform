import React, { useState } from 'react';
import { HelpCircle, Save } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import {
  DayOfWeek,
  DispatchPolicy,
  MaterialReleaseMode,
  PlanningFrequencyMode,
  ProductionPolicies,
  WoAcceptance,
  WorkCenterId,
} from '../../types/micss';

export const ProductionPoliciesScreens: React.FC = () => {
  const {
    activeSubScreen,
    activeScenario,
    updateProductionPolicies,
    setActiveSubScreen,
    setActiveModal,
  } = useMicss();

  const [draft, setDraft] = useState<ProductionPolicies>(() =>
    JSON.parse(JSON.stringify(activeScenario.productionPolicies))
  );
  const [redLineTimes, setRedLineTimes] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const p of activeScenario.products) map[p.id] = p.redLineTime;
    return map;
  });
  const { updateProductParameters } = useMicss();

  const saveAndClose = (e: React.FormEvent) => {
    e.preventDefault();
    updateProductionPolicies(draft);
    setActiveSubScreen('main');
  };

  if (activeSubScreen === 'rawMaterialRelease') {
    const modes: { id: MaterialReleaseMode; title: string; desc: string }[] = [
      {
        id: 'Immediate release',
        title: 'Immediate release',
        desc: 'Materials are introduced to the production floor (GT) as soon as a new customer order appears in the Master Production Schedule.',
      },
      {
        id: 'MRP',
        title: 'MRP',
        desc: 'Materials are released according to a Manufacturing Resource Planning schedule using the configured task lead time.',
      },
      {
        id: 'Manual release',
        title: 'Manual release',
        desc: 'Requires the operator to manually command material release for each order in the Master Production Schedule.',
      },
    ];

    return (
      <form onSubmit={saveAndClose} className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Raw Material Release</h2>
            <p className="text-xs text-slate-500">Production View | Policies | Raw material release (Figures B.14–B.15, p. 293)</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'help', topicId: 'productionPolicies' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
            Help
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2.5 border border-slate-200 rounded-md p-4">
            <div className="text-xs font-semibold text-slate-800 mb-2">Policy</div>
            {modes.map((m) => (
              <label key={m.id} className="flex items-start gap-2.5 p-2.5 rounded hover:bg-slate-50 cursor-pointer">
                <input
                  type="radio"
                  name="raw-material-release"
                  checked={draft.materialReleaseMode === m.id}
                  onChange={() => setDraft((d) => ({ ...d, materialReleaseMode: m.id }))}
                  className="mt-0.5 text-sky-700"
                />
                <div>
                  <div className="text-xs font-semibold text-slate-900">{m.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{m.desc}</div>
                </div>
              </label>
            ))}
          </div>

          <div className="border border-slate-200 rounded-md p-4 space-y-4">
            <div className="text-xs font-semibold text-slate-800">Parameters</div>
            {draft.materialReleaseMode === 'MRP' ? (
              <div className="space-y-3">
                <div>
                  <label htmlFor="mrp-lead-time" className="block text-xs font-medium text-slate-700 mb-1">
                    Default MRP lead time (Days)
                  </label>
                  <input
                    id="mrp-lead-time"
                    type="number"
                    min={1}
                    max={60}
                    value={draft.mrpLeadTimeDays}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, mrpLeadTimeDays: Math.max(1, Number(e.target.value) || 1) }))
                    }
                    className="w-32 px-3 py-1.5 text-xs font-mono-num border border-slate-300 rounded"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.mrpWorkOrderForU1}
                    onChange={(e) => setDraft((d) => ({ ...d, mrpWorkOrderForU1: e.target.checked }))}
                  />
                  Work Order for U1 ...
                </label>
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                {draft.materialReleaseMode === 'Immediate release'
                  ? 'No extra lead-time parameters required. Orders enter GT immediately upon appearing in the MPS.'
                  : 'In Manual release mode, open Master Production Schedule and click "Release Material" on individual pending work orders.'}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setActiveSubScreen('main')}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            <Save className="w-3.5 h-3.5" />
            OK / Apply Release Policy
          </button>
        </div>
      </form>
    );
  }

  if (activeSubScreen === 'machinePolicy') {
    const workCenters: WorkCenterId[] = ['GT', 'MA', 'MB', 'MC', 'MD', 'AS', 'PK'];
    const dispatchOptions: DispatchPolicy[] = ['FIFO', 'Save setups', 'Schedule', 'EDD'];
    const acceptanceOptions: WoAcceptance[] = ['Complete WO', 'Partial WO'];

    return (
      <form onSubmit={saveAndClose} className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Set Machine Policy</h2>
            <p className="text-xs text-slate-500">Dispatch Policy & WO Acceptance per Work Center (Figures B.16–B.17, pp. 294–295)</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'help', topicId: 'productionPolicies' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
            Help
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Work Center</th>
                <th className="py-2.5 px-3 font-semibold">Dispatch Policy</th>
                <th className="py-2.5 px-3 font-semibold">WO Acceptance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workCenters.map((wc) => (
                <tr key={wc}>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{wc}</td>
                  <td className="py-2 px-3">
                    <select
                      aria-label={`${wc} Dispatch Policy`}
                      value={draft.machinePolicies[wc].dispatchPolicy}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          machinePolicies: {
                            ...d.machinePolicies,
                            [wc]: { ...d.machinePolicies[wc], dispatchPolicy: e.target.value as DispatchPolicy },
                          },
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                    >
                      {dispatchOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-3">
                    <select
                      aria-label={`${wc} WO Acceptance`}
                      value={draft.machinePolicies[wc].woAcceptance}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          machinePolicies: {
                            ...d.machinePolicies,
                            [wc]: { ...d.machinePolicies[wc], woAcceptance: e.target.value as WoAcceptance },
                          },
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                    >
                      {acceptanceOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs border-t border-slate-200 pt-3">
          <div>
            <div className="font-semibold text-slate-800 mb-1">Dispatch Policy Options</div>
            <ul className="space-y-1 text-slate-600">
              <li><strong>FIFO:</strong> First arrived at work center.</li>
              <li><strong>Save setups:</strong> Groups same-setup orders even if not due immediately.</li>
              <li><strong>Schedule:</strong> Operator manually schedules each order.</li>
              <li><strong>EDD:</strong> Earliest due date first, breaking setups if required.</li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-slate-800 mb-1">WO Acceptance Options</div>
            <ul className="space-y-1 text-slate-600">
              <li><strong>Complete WO:</strong> Waits until all units in the WO are physically present.</li>
              <li><strong>Partial WO:</strong> Starts as soon as any subset of the WO arrives.</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setActiveSubScreen('main')}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            <Save className="w-3.5 h-3.5" />
            OK / Apply Machine Policy
          </button>
        </div>
      </form>
    );
  }

  if (activeSubScreen === 'workOrderPlanning') {
    return (
      <form onSubmit={saveAndClose} className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Work Order Planning</h2>
          <p className="text-xs text-slate-500">Planning Frequency & Batching Policy (Figures B.18–B.19, pp. 296–297)</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="border border-slate-200 rounded-md p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-800">Planning Frequency</div>
            {(['Fixed interval', 'Weekly'] as PlanningFrequencyMode[]).map((mode) => (
              <label key={mode} className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="radio"
                  name="planning-freq"
                  checked={draft.planningFrequency === mode}
                  onChange={() => setDraft((d) => ({ ...d, planningFrequency: mode }))}
                />
                {mode}
              </label>
            ))}

            <div className="pt-2 border-t border-slate-100">
              {draft.planningFrequency === 'Fixed interval' ? (
                <label className="block text-xs text-slate-700">
                  Fixed interval (Days):
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={draft.fixedIntervalDays}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, fixedIntervalDays: Math.max(1, Number(e.target.value) || 1) }))
                    }
                    className="ml-2 w-20 px-2.5 py-1 font-mono-num border border-slate-300 rounded"
                  />
                </label>
              ) : (
                <label className="block text-xs text-slate-700">
                  Day of week:
                  <select
                    value={draft.weeklyDay}
                    onChange={(e) => setDraft((d) => ({ ...d, weeklyDay: e.target.value as DayOfWeek }))}
                    className="ml-2 px-2.5 py-1 border border-slate-300 rounded bg-white"
                  >
                    {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as DayOfWeek[]).map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </div>

          <div className="border border-slate-200 rounded-md p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-800">Batching Policy</div>
            <label className="block text-xs text-slate-700">
              Minimum production batch (Units):
              <input
                type="number"
                min={1}
                max={1000}
                value={draft.minProductionBatch}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, minProductionBatch: Math.max(1, Number(e.target.value) || 1) }))
                }
                className="ml-2 w-24 px-2.5 py-1 font-mono-num border border-slate-300 rounded"
              />
            </label>
            <p className="text-xs text-slate-600 leading-relaxed">
              Example (p. 297): If firm orders total 70 units and Minimum Production Batch is {draft.minProductionBatch}, the work order releases for {Math.max(70, draft.minProductionBatch)} units. Surplus units go to finished goods inventory for future orders.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button type="button" onClick={() => setActiveSubScreen('main')} className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md">
            Cancel
          </button>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800">
            <Save className="w-3.5 h-3.5" />
            OK / Save Planning Policy
          </button>
        </div>
      </form>
    );
  }

  if (activeSubScreen === 'redLevelPolicy') {
    const handleSaveRedLevel = (e: React.FormEvent) => {
      e.preventDefault();
      updateProductionPolicies(draft);
      const paramUpdates = {} as Record<
        'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
        { qlt: number; price: number; safetyStock: number; redLineTime: number }
      >;
      for (const p of activeScenario.products) {
        paramUpdates[p.id] = {
          qlt: p.qlt,
          price: p.price,
          safetyStock: p.safetyStock,
          redLineTime: Math.max(0, redLineTimes[p.id] ?? 0),
        };
      }
      updateProductParameters(paramUpdates);
      setActiveSubScreen('main');
    };

    return (
      <form onSubmit={handleSaveRedLevel} className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Red Level Policy</h2>
          <p className="text-xs text-slate-500">Order red-line warning thresholds and shop-floor expediting (p. 298)</p>
        </div>

        <label className="flex items-start gap-3 p-3.5 border border-slate-200 rounded-md bg-slate-50/70 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.redLineLevelPolicyEnabled}
            onChange={(e) => setDraft((d) => ({ ...d, redLineLevelPolicyEnabled: e.target.checked }))}
            className="mt-0.5 text-red-600 rounded"
          />
          <div>
            <div className="text-xs font-semibold text-slate-900">Red-line level policy (Expedite Red Orders)</div>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              When checked, any work center receiving a red order switches to it immediately after finishing its current order regardless of dispatch policy, and processes it even when only part of the WO is present under Complete WO.
            </p>
          </div>
        </label>

        <div className="border border-slate-200 rounded-md overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2 px-3 font-semibold">Product</th>
                <th className="py-2 px-3 font-semibold">Red-Line Time (Work Days before Due Date)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.products.map((p) => (
                <tr key={p.id}>
                  <td className="py-2 px-3 font-bold text-slate-900">{p.id}</td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={redLineTimes[p.id] ?? 0}
                      onChange={(e) =>
                        setRedLineTimes((prev) => ({
                          ...prev,
                          [p.id]: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="w-28 px-2.5 py-1 font-mono-num border border-slate-300 rounded"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button type="button" onClick={() => setActiveSubScreen('main')} className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md">
            Cancel
          </button>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800">
            <Save className="w-3.5 h-3.5" />
            Save Red Level Policy
          </button>
        </div>
      </form>
    );
  }

  if (activeSubScreen === 'planningForContracts') {
    const approxCalWeeks = (draft.contractStartDaysBeforeShipment / 5).toFixed(1);
    return (
      <form onSubmit={saveAndClose} className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Planning for Contracts</h2>
          <p className="text-xs text-slate-500">Material release offset for recurring contract deliveries (p. 298)</p>
        </div>

        <div className="space-y-3">
          <label htmlFor="contract-days" className="block text-xs font-semibold text-slate-800">
            Days to start before shipment (Work Days):
          </label>
          <div className="flex items-center gap-4">
            <input
              id="contract-days"
              type="number"
              min={1}
              max={120}
              value={draft.contractStartDaysBeforeShipment}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  contractStartDaysBeforeShipment: Math.max(1, Number(e.target.value) || 1),
                }))
              }
              className="w-28 px-3 py-2 text-sm font-mono-num border border-slate-300 rounded-md"
            />
            <span className="text-xs text-slate-600">
              ≈ {approxCalWeeks} calendar weeks (5 work days/week)
            </span>
          </div>
        </div>

        {/* Explanatory Timeline Visualization */}
        <div className="border border-slate-200 rounded-md p-4 bg-slate-50/70 space-y-2">
          <div className="text-xs font-semibold text-slate-700">Recurring Contract Lead Timeline</div>
          <div className="flex items-center gap-3 text-xs">
            <div className="px-3 py-2 bg-sky-700 text-white rounded font-medium shrink-0">
              T − {draft.contractStartDaysBeforeShipment} Work Days: Release Materials
            </div>
            <div className="flex-1 h-1.5 bg-sky-200 rounded relative" />
            <div className="px-3 py-2 bg-slate-900 text-white rounded font-medium shrink-0">
              Day 0: Incremental Contract Shipment
            </div>
          </div>
          <p className="text-xs text-slate-500">
            For example (p. 298), 44 work days (~2 months) releases materials 44 working days prior to each scheduled monthly delivery.
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button type="button" onClick={() => setActiveSubScreen('main')} className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md">
            Cancel
          </button>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800">
            <Save className="w-3.5 h-3.5" />
            Save Contract Planning
          </button>
        </div>
      </form>
    );
  }

  return null;
};
