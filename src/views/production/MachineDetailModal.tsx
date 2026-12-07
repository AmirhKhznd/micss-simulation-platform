import React from 'react';
import { ModalShell } from '../../components/common/ModalShell';
import { useMicss } from '../../state/MicssContext';
import { PRODUCT_ROUTINGS, WORK_CENTER_META } from '../../data/adv200Baseline';
import { ProductId } from '../../types/micss';

export const MachineDetailModal: React.FC<{ machineId: string; onClose: () => void }> = ({
  machineId,
  onClose,
}) => {
  const { activeScenario, openWorkOrderStatus, navigateToViewScreen } = useMicss();
  const machine = activeScenario.machines.find((m) => m.id === machineId);

  if (!machine) return null;

  const meta = WORK_CENTER_META[machine.workCenter];
  const load = activeScenario.workCenterLoads.find((l) => l.workCenter === machine.workCenter);

  const machineTasks = (Object.keys(PRODUCT_ROUTINGS) as ProductId[]).flatMap((pid) =>
    PRODUCT_ROUTINGS[pid].steps
      .filter((s) => s.workCenter === machine.workCenter)
      .map((s) => ({ product: pid, ...s }))
  );

  return (
    <ModalShell
      title={`Machine Detail — ${machine.id}`}
      subtitle={`${meta.name} · ${meta.role}`}
      onClose={onClose}
      helpTopicId="production"
      footer={
        <div className="flex items-center justify-between w-full">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigateToViewScreen('production', 'machinePolicy');
            }}
            className="px-3 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 rounded-md hover:bg-sky-100"
          >
            Edit Machine Policy
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border border-slate-200 rounded-md p-3 bg-slate-50/70">
          <div>
            <div className="text-slate-500">Status</div>
            <div className="text-sm font-semibold text-slate-900 mt-0.5">{machine.status}</div>
          </div>
          <div>
            <div className="text-slate-500">Current Product-Step</div>
            <div className="text-sm font-mono-num font-semibold text-slate-900 mt-0.5">
              {machine.product} {machine.step}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Active Work Order</div>
            <div className="mt-0.5">
              {machine.wo ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openWorkOrderStatus(machine.wo);
                  }}
                  className="text-sm font-mono-num font-semibold text-sky-700 hover:underline"
                >
                  {machine.wo} (View Flow)
                </button>
              ) : (
                <span className="text-sm text-slate-400">None</span>
              )}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Units Left</div>
            <div className="text-sm font-mono-num font-semibold text-slate-900 mt-0.5">
              {machine.left ?? '—'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border border-slate-200 rounded-md p-3">
          <div>
            <span className="text-slate-500">Setup Time (Su):</span>{' '}
            <span className="font-mono-num font-semibold text-slate-900">{machine.setupTimeMinutes} min</span>
          </div>
          <div>
            <span className="text-slate-500">Dispatch Policy:</span>{' '}
            <span className="font-semibold text-slate-900">{machine.dispatchPolicy}</span>
          </div>
          <div>
            <span className="text-slate-500">WO Acceptance:</span>{' '}
            <span className="font-semibold text-slate-900">{machine.woAcceptance}</span>
          </div>
        </div>

        {load && (
          <div className="text-slate-600">
            Work center committed load:{' '}
            <span className="font-mono-num font-semibold text-slate-900">
              {Math.floor(load.committedMinutes / 60)}h {(load.committedMinutes % 60).toString().padStart(2, '0')}m
            </span>{' '}
            · Physically queued:{' '}
            <span className="font-mono-num font-semibold text-emerald-700">
              {Math.floor(load.queuedMinutes / 60)}h {(load.queuedMinutes % 60).toString().padStart(2, '0')}m
            </span>
          </div>
        )}

        <div>
          <h3 className="font-semibold text-slate-800 mb-2">
            Multifunctional Tasks Performed at {machine.workCenter}
          </h3>
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2 px-3 font-semibold">Product</th>
                  <th className="py-2 px-3 font-semibold">Step</th>
                  <th className="py-2 px-3 font-semibold text-right">Time / Unit</th>
                  <th className="py-2 px-3 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {machineTasks.map((t) => (
                  <tr key={`${t.product}-${t.jobId}`}>
                    <td className="py-2 px-3 font-semibold text-slate-900">{t.product}</td>
                    <td className="py-2 px-3 font-mono-num">{t.jobId}</td>
                    <td className="py-2 px-3 font-mono-num text-right">{t.minutesPerUnit} min</td>
                    <td className="py-2 px-3 text-slate-500">
                      {t.fidelity === 'original' ? 'Appendix B' : 'Inferred'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ModalShell>
  );
};
