import React from 'react';
import { ArrowRight, Wrench } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { WORK_CENTER_META } from '../../data/adv200Baseline';
import { MachineInstance, WorkCenterId } from '../../types/micss';
import { formatMinutesToHHMM } from '../../utils/calculations';

const STATUS_STYLES: Record<
  MachineInstance['status'],
  { border: string; badgeBg: string; badgeText: string; label: string }
> = {
  'Prod.': {
    border: 'border-emerald-300',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-800',
    label: 'Prod.',
  },
  Idle: {
    border: 'border-slate-200',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    label: 'Idle',
  },
  Setup: {
    border: 'border-amber-300',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800',
    label: 'Setup',
  },
  Break: {
    border: 'border-red-300',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-800',
    label: 'Break',
  },
};

export const ProductionFloorDashboard: React.FC = () => {
  const {
    activeScenario,
    viewTotalLoad,
    setViewTotalLoad,
    setActiveModal,
    openWorkOrderStatus,
    setActiveSubScreen,
  } = useMicss();

  if (viewTotalLoad) {
    // View Total Load Mode (Figure B.20, page 299)
    const maxMinutes = Math.max(
      ...activeScenario.workCenterLoads.map((l) => Math.max(l.committedMinutes, l.queuedMinutes)),
      7200
    );

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Machines — Total Load Mode
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Committed MPS workload vs. physically queued available work at each work center (Figure B.20, p. 299)
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-red-700">
              <span className="w-3 h-3 rounded-xs bg-red-600 inline-block" aria-hidden="true" />
              Committed Load (Existing WO)
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block" aria-hidden="true" />
              Queued Load (Available at WC)
            </span>
            <button
              type="button"
              onClick={() => setViewTotalLoad(false)}
              className="text-sky-700 hover:text-sky-900 font-medium"
            >
              Switch to Floor Cards
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activeScenario.workCenterLoads.map((load) => {
            const meta = WORK_CENTER_META[load.workCenter];
            const machineSample = activeScenario.machines.find(
              (m) => m.workCenter === load.workCenter
            );
            const committedPct = Math.min(100, (load.committedMinutes / maxMinutes) * 100);
            const queuedPct = Math.min(100, (load.queuedMinutes / maxMinutes) * 100);

            return (
              <div
                key={load.workCenter}
                className="border border-slate-200 rounded-md p-4 space-y-3 bg-slate-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-slate-900">{load.workCenter}</span>
                    <span className="text-xs text-slate-500 ml-2">
                      {machineSample?.dispatchPolicy ?? 'Save setups'} · Su: {machineSample?.setupTimeMinutes ?? 0}m
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {meta.machineCount} {load.workCenter === 'AS' ? 'assembly station' : meta.machineCount > 1 ? 'machines' : 'machine'}
                  </span>
                </div>

                <div className="space-y-2">
                  {/* Top Bar: Committed Load (Red) */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600">Committed (MPS)</span>
                      <span className="font-mono-num font-semibold text-red-700">
                        {formatMinutesToHHMM(load.committedMinutes)}
                      </span>
                    </div>
                    <div className="h-3 w-full bg-slate-200/70 rounded-xs overflow-hidden">
                      <div
                        className="h-full bg-red-600 rounded-xs transition-all"
                        style={{ width: `${committedPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Bottom Bar: Queued Load (Green) */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600">Queued (Physically Available)</span>
                      <span className="font-mono-num font-semibold text-emerald-700">
                        {formatMinutesToHHMM(load.queuedMinutes)}
                      </span>
                    </div>
                    <div className="h-3 w-full bg-slate-200/70 rounded-xs overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-xs transition-all"
                        style={{ width: `${queuedPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-200 pt-3">
          Note: Under Immediate Release, Committed Load equals Queued Load at Gating Operation (GT) because materials enter GT immediately upon MPS appearance (p. 299).
        </p>
      </div>
    );
  }

  // Standard Production Floor Layout matching Figure B.7 (left stack GT, MA, MB, MC; right stack MD, AS, PK)
  const leftWorkCenters: WorkCenterId[] = ['GT', 'MA', 'MB', 'MC'];
  const rightWorkCenters: WorkCenterId[] = ['MD', 'AS', 'PK'];

  const renderWorkCenterBlock = (wc: WorkCenterId) => {
    const wcMachines = activeScenario.machines.filter((m) => m.workCenter === wc);
    const meta = WORK_CENTER_META[wc];
    const policy = activeScenario.productionPolicies.machinePolicies[wc];

    return (
      <div key={wc} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold font-display">{wc}</span>
            <span className="text-xs text-slate-300">{meta.role}</span>
          </div>
          <div className="text-xs text-slate-300 font-mono-num">
            {policy.dispatchPolicy} · Su:{wcMachines[0]?.setupTimeMinutes ?? meta.defaultSetupMinutes}
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {wcMachines.map((machine) => {
            const st = STATUS_STYLES[machine.status];
            return (
              <div
                key={machine.id}
                className="p-3.5 hover:bg-slate-50/80 transition-colors"
              >
                <div className="grid grid-cols-12 gap-2 items-center text-xs">
                  <div className="col-span-3 sm:col-span-2">
                    <div className="text-[11px] text-slate-500">Status</div>
                    <span
                      className={`inline-block mt-0.5 px-2 py-0.5 font-semibold rounded ${st.badgeBg} ${st.badgeText}`}
                    >
                      {st.label}
                    </span>
                  </div>

                  <div className="col-span-4 sm:col-span-3">
                    <div className="text-[11px] text-slate-500">Product-Step</div>
                    <div className="font-mono-num font-semibold text-slate-900 mt-0.5">
                      {machine.product} {machine.step}
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-2">
                    <div className="text-[11px] text-slate-500">WO</div>
                    {machine.wo ? (
                      <button
                        type="button"
                        onClick={() => openWorkOrderStatus(machine.wo)}
                        className="font-mono-num font-semibold text-sky-700 hover:underline mt-0.5"
                      >
                        {machine.wo}
                      </button>
                    ) : (
                      <span className="text-slate-400 font-mono-num mt-0.5 block">—</span>
                    )}
                  </div>

                  <div className="col-span-3 sm:col-span-2 text-right">
                    <div className="text-[11px] text-slate-500">Left</div>
                    <div className="font-mono-num font-bold text-slate-900 mt-0.5">
                      {machine.left !== null ? machine.left : '—'}
                    </div>
                  </div>

                  <div className="col-span-12 sm:col-span-3 flex sm:justify-end mt-2 sm:mt-0">
                    <button
                      type="button"
                      onClick={() => setActiveModal({ type: 'machineDetail', machineId: machine.id })}
                      aria-label={`Inspect machine ${machine.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-100"
                    >
                      {machine.id}
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Physical Production Floor — 7 Work Centers (8 Machines + 1 Assembly Operation)
          </h2>
          <p className="text-xs text-slate-500">
            Click any machine ID to inspect tasks and policy settings, or click a Work Order number to trace logical WIP flow.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setActiveSubScreen('allProductsRouting')}
            className="text-sky-700 hover:text-sky-900 font-medium"
          >
            All Products Routing
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => setActiveSubScreen('machinePolicy')}
            className="text-sky-700 hover:text-sky-900 font-medium inline-flex items-center gap-1"
          >
            <Wrench className="w-3.5 h-3.5" />
            Machine Policy
          </button>
        </div>
      </div>

      {/* Physical floor 2-column layout matching Figure B.7 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        <div className="space-y-4">{leftWorkCenters.map(renderWorkCenterBlock)}</div>
        <div className="space-y-4">{rightWorkCenters.map(renderWorkCenterBlock)}</div>
      </div>
    </div>
  );
};
