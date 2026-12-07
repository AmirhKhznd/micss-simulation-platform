import React, { useState } from 'react';
import { ModalShell } from './ModalShell';
import { useMicss } from '../../state/MicssContext';
import { formatCurrency } from '../../utils/calculations';

export const LegendModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <ModalShell
      title="MICSS Status & Visual Legend"
      subtitle="Color semantics and non-color state indicators across all views"
      onClose={onClose}
      helpTopicId="overview"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
        >
          Close
        </button>
      }
    >
      <div className="space-y-4 text-sm">
        <div>
          <h3 className="text-xs font-semibold text-slate-800 mb-2">Machine & Work Center States</h3>
          <div className="border border-slate-200 rounded-md divide-y divide-slate-100">
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="font-medium text-emerald-700">Prod. (Producing)</span>
              <span className="text-xs text-slate-600">Actively processing units on a work order</span>
            </div>
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="font-medium text-slate-600">Idle</span>
              <span className="text-xs text-slate-600">Set up for listed product-step; no WIP queued</span>
            </div>
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="font-medium text-amber-700">Setup</span>
              <span className="text-xs text-slate-600">Changing tooling/setup between different products (Su: min)</span>
            </div>
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="font-medium text-red-700">Break (Breakdown)</span>
              <span className="text-xs text-slate-600">Unavailable; maintenance automatically dispatched</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-800 mb-2">Total Load Mode & Warning Flags</h3>
          <div className="border border-slate-200 rounded-md divide-y divide-slate-100 text-xs">
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="font-semibold text-red-700">Committed Load (Top Bar)</span>
              <span className="text-slate-600">Hours committed in MPS (Time to finish existing WO)</span>
            </div>
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="font-semibold text-emerald-700">Queued Load (Bottom Bar)</span>
              <span className="text-slate-600">Hours physically waiting at work center (Available work)</span>
            </div>
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="font-semibold text-red-700">Red-Line Order / Material Flag</span>
              <span className="text-slate-600">Order due within Red Line Time or material below Red Line Level</span>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

export const SessionInfoModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { activeScenario } = useMicss();
  const info = activeScenario.generalInfo;
  const availableCredit = info.bankCreditLine + Math.min(0, activeScenario.cash);

  return (
    <ModalShell
      title="General Information"
      subtitle={`Session credit & asset parameters · ${activeScenario.fileTag}`}
      onClose={onClose}
      helpTopicId="session"
      maxWidth="md"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
        >
          Close
        </button>
      }
    >
      <div className="space-y-4">
        <div className="border border-slate-200 rounded-md divide-y divide-slate-100 text-sm">
          <div className="px-4 py-2.5 flex justify-between items-center">
            <span className="text-slate-600">Bank credit line</span>
            <span className="font-mono-num font-semibold text-slate-900">{formatCurrency(info.bankCreditLine)}</span>
          </div>
          <div className="px-4 py-2.5 flex justify-between items-center">
            <span className="text-slate-600">Remaining credit line available</span>
            <span className="font-mono-num font-semibold text-sky-800">{formatCurrency(availableCredit)}</span>
          </div>
          <div className="px-4 py-2.5 flex justify-between items-center">
            <span className="text-slate-600">Client credit line</span>
            <span className="font-mono-num font-medium text-slate-900">{info.clientCreditLineDays} Days</span>
          </div>
          <div className="px-4 py-2.5 flex justify-between items-center">
            <span className="text-slate-600">Supplier credit line</span>
            <span className="font-mono-num font-medium text-slate-900">{info.supplierCreditLineDays} Days</span>
          </div>
          <div className="px-4 py-2.5 flex justify-between items-center">
            <span className="text-slate-600">Building value</span>
            <span className="font-mono-num font-medium text-slate-900">{formatCurrency(info.buildingValue)}</span>
          </div>
          <div className="px-4 py-2.5 flex justify-between items-center">
            <span className="text-slate-600">Machine value</span>
            <span className="font-mono-num font-medium text-slate-900">{formatCurrency(info.machineValue)}</span>
          </div>
          <div className="px-4 py-2.5 flex justify-between items-center">
            <span className="text-slate-600">Exponential smoothing factor</span>
            <span className="font-mono-num font-medium text-slate-900">{info.exponentialSmoothingFactor.toFixed(2)}</span>
          </div>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Documented ADV200 example note (Appendix B, p. 309): Suppliers must be paid within {info.supplierCreditLineDays} days while customers pay in {info.clientCreditLineDays}+ days, so negative cash draws against the {formatCurrency(info.bankCreditLine)} credit line and generates Finance Expenses.
        </p>
      </div>
    </ModalShell>
  );
};

export const SavePoliciesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { savePolicyPreset } = useMicss();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a preset name.');
      return;
    }
    savePolicyPreset(name, description);
    onClose();
  };

  return (
    <ModalShell
      title="Save Policies"
      subtitle="Save current Marketing, Production, and Purchasing policies as a local demonstration preset"
      onClose={onClose}
      helpTopicId="session"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="preset-name" className="block text-xs font-medium text-slate-700 mb-1">
            Preset Name
          </label>
          <input
            id="preset-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g., EDD + Partial WO Batch 40"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-sky-600 focus:outline-none"
          />
          {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
        </div>
        <div>
          <label htmlFor="preset-desc" className="block text-xs font-medium text-slate-700 mb-1">
            Notes (Optional)
          </label>
          <textarea
            id="preset-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the policy hypothesis you want to test..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-sky-600 focus:outline-none"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            Save Preset
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const LoadPoliciesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { policyPresets, loadPolicyPreset, resetPoliciesToScenarioBaseline } = useMicss();

  return (
    <ModalShell
      title="Load Policies"
      subtitle="Restore a previously saved policy configuration preset"
      onClose={onClose}
      helpTopicId="session"
      maxWidth="md"
      footer={
        <div className="flex items-center justify-between w-full">
          <button
            type="button"
            onClick={() => {
              resetPoliciesToScenarioBaseline();
              onClose();
            }}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
          >
            Restore adv200.mcb Defaults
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
      {policyPresets.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800">No saved policy presets yet</p>
          <p className="text-xs text-slate-500">
            Use Session → Save Policies to store your current policy settings before resetting or comparing runs.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
          {policyPresets.map((preset) => (
            <div key={preset.id} className="p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">{preset.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Saved {preset.createdAt} · {preset.productionPolicies.materialReleaseMode} · Min Batch {preset.productionPolicies.minProductionBatch}
                </div>
                <p className="text-xs text-slate-600 mt-1">{preset.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  loadPolicyPreset(preset.id);
                  onClose();
                }}
                className="px-3 py-1.5 text-xs font-medium text-white bg-sky-700 rounded-md hover:bg-sky-800 shrink-0"
              >
                Load
              </button>
            </div>
          ))}
        </div>
      )}
    </ModalShell>
  );
};

export const PolicyDecisionsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { decisionLog } = useMicss();
  return (
    <ModalShell
      title="Policy Decisions Log"
      subtitle="Chronological log of policy and session changes during this run"
      onClose={onClose}
      helpTopicId="session"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
        >
          Close
        </button>
      }
    >
      <div className="border border-slate-200 rounded-md divide-y divide-slate-100 max-h-96 overflow-y-auto">
        {decisionLog.map((d) => (
          <div key={d.id} className="px-4 py-2.5 flex items-start justify-between gap-4 text-xs">
            <div>
              <span className="font-semibold text-slate-800">{d.area}</span>
              <span className="text-slate-400 mx-1.5">·</span>
              <span className="text-slate-700">{d.summary}</span>
            </div>
            <span className="font-mono-num text-slate-500 shrink-0">{d.timestamp}</span>
          </div>
        ))}
      </div>
    </ModalShell>
  );
};

export const OpenScenarioModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { scenarios, activeScenario, selectScenario } = useMicss();

  return (
    <ModalShell
      title="Open Session"
      subtitle="Select an .mcb simulation scenario file to load"
      onClose={onClose}
      helpTopicId="session"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
        >
          Close
        </button>
      }
    >
      <div className="border border-slate-200 rounded-md divide-y divide-slate-200">
        {scenarios.map((s) => {
          const isCurrent = s.id === activeScenario.id;
          return (
            <div key={s.id} className="p-3.5 flex items-center justify-between gap-4 hover:bg-slate-50">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{s.name}</span>
                  <span className="text-xs font-mono-num text-slate-500">{s.fileTag}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{s.description}</p>
              </div>
              <button
                type="button"
                disabled={isCurrent}
                onClick={() => {
                  selectScenario(s.id);
                  onClose();
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md shrink-0 ${
                  isCurrent
                    ? 'bg-slate-100 text-slate-500 cursor-default'
                    : 'bg-sky-700 text-white hover:bg-sky-800'
                }`}
              >
                {isCurrent ? 'Active' : 'Open'}
              </button>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};
