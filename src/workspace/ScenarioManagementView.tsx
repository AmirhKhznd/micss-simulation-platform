import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Copy, Edit3, Plus, Trash2 } from 'lucide-react';
import { useMicss } from '../state/MicssContext';
import { calculateProductThroughputPerUnit, formatCurrency } from '../utils/calculations';
import { FidelityNote } from '../components/common/FidelityNote';

export const ScenarioManagementView: React.FC = () => {
  const {
    scenarios,
    activeScenario,
    selectScenario,
    createScenario,
    duplicateScenario,
    updateScenarioMeta,
    deleteScenario,
  } = useMicss();

  const [tab, setTab] = useState<'library' | 'compare'>('library');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [createBaseId, setCreateBaseId] = useState(activeScenario.id);
  const [createError, setCreateError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editMultiplier, setEditMultiplier] = useState(1.0);

  const [compareIds, setCompareIds] = useState<string[]>(() =>
    scenarios.slice(0, 3).map((s) => s.id)
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setCreateError('Please enter a scenario name.');
      return;
    }
    createScenario(newName, newDesc, createBaseId);
    setNewName('');
    setNewDesc('');
    setShowCreateForm(false);
    setCreateError('');
  };

  const toggleCompareId = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : prev.length < 4
        ? [...prev, id]
        : [...prev.slice(1), id]
    );
  };

  const comparedScenarios = scenarios.filter((s) => compareIds.includes(s.id));

  const compareChartData = comparedScenarios.map((s) => {
    const totalOrders = s.products.reduce((sum, p) => sum + p.firmOrders, 0);
    const totalFg = s.products.reduce((sum, p) => sum + p.fg, 0);
    const totalWip = s.products.reduce((sum, p) => sum + p.wip, 0);
    const avgThroughput =
      s.products.reduce((sum, p) => sum + calculateProductThroughputPerUnit(p), 0) /
      s.products.length;
    return {
      name: s.fileTag.replace('.mcb', ''),
      Reputation: s.reputation,
      'Firm Orders': totalOrders,
      FG: totalFg,
      WIP: totalWip,
      'Cash ($k)': Math.round(s.cash / 1000),
      'Avg Throughput ($)': Math.round(avgThroughput),
    };
  });

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Scenario Management</h2>
            <p className="text-xs text-slate-500">
              Manage baseline (adv200.mcb) and demonstration scenarios, or compare operational outcomes side-by-side
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setTab('library')}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap ${
                  tab === 'library' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Scenario Library
              </button>
              <button
                type="button"
                onClick={() => setTab('compare')}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap ${
                  tab === 'compare' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Compare Scenarios
              </button>
            </div>

            {tab === 'library' && (
              <button
                type="button"
                onClick={() => setShowCreateForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Scenario
              </button>
            )}
          </div>
        </div>

        {showCreateForm && tab === 'library' && (
          <form onSubmit={handleCreate} className="border border-sky-200 bg-sky-50/40 rounded-md p-4 space-y-3 text-xs">
            <div className="font-semibold text-slate-900">Create New Demonstration Scenario</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-scen-name" className="block font-medium text-slate-700 mb-1">
                  Scenario Name
                </label>
                <input
                  id="new-scen-name"
                  type="text"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    setCreateError('');
                  }}
                  placeholder="e.g., Fast Supplier + EDD Experiment"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded"
                />
                {createError && <p className="text-red-600 mt-1">{createError}</p>}
              </div>
              <div>
                <label htmlFor="new-scen-base" className="block font-medium text-slate-700 mb-1">
                  Clone Starting Configuration From
                </label>
                <select
                  id="new-scen-base"
                  value={createBaseId}
                  onChange={(e) => setCreateBaseId(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded"
                >
                  {scenarios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="new-scen-desc" className="block font-medium text-slate-700 mb-1">
                Description
              </label>
              <input
                id="new-scen-desc"
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Notes on demand, capacity, or policy assumptions..."
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded text-slate-700"
              >
                Cancel
              </button>
              <button type="submit" className="px-3 py-1.5 bg-sky-700 text-white font-semibold rounded hover:bg-sky-800">
                Save & Activate
              </button>
            </div>
          </form>
        )}

        {tab === 'library' ? (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
            {scenarios.map((s) => {
              const isActive = s.id === activeScenario.id;
              const isEditing = editingId === s.id;

              return (
                <div key={s.id} className={`p-4 space-y-2 ${isActive ? 'bg-sky-50/50' : 'bg-white'}`}>
                  {isEditing ? (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          aria-label="Edit scenario name"
                          className="px-3 py-1.5 border border-slate-300 rounded bg-white"
                        />
                        <input
                          type="text"
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          aria-label="Edit scenario description"
                          className="md:col-span-2 px-3 py-1.5 border border-slate-300 rounded bg-white"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2">
                          Demand Multiplier:
                          <input
                            type="number"
                            step={0.05}
                            min={0.3}
                            max={2.5}
                            value={editMultiplier}
                            onChange={(e) => setEditMultiplier(Number(e.target.value) || 1)}
                            className="w-20 px-2 py-1 font-mono-num border border-slate-300 rounded bg-white"
                          />
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1 bg-white border border-slate-200 rounded"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateScenarioMeta(s.id, editName, editDesc, editMultiplier);
                              setEditingId(null);
                            }}
                            className="px-3 py-1 bg-sky-700 text-white font-semibold rounded"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">{s.name}</h3>
                          <span className="text-xs font-mono-num text-slate-500">{s.fileTag}</span>
                          {isActive && (
                            <span className="text-xs font-semibold text-sky-700">· Active</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{s.description}</p>
                        <div className="text-[11px] font-mono-num text-slate-500 pt-1">
                          Reputation: {s.reputation} · Cash: {formatCurrency(s.cash)} · Release: {s.productionPolicies.materialReleaseMode} · Min Batch: {s.productionPolicies.minProductionBatch} · Demand Factor: {s.demandMultiplier.toFixed(2)}x
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isActive}
                          onClick={() => selectScenario(s.id)}
                          className={`px-3 py-1.5 text-xs font-medium rounded ${
                            isActive
                              ? 'bg-slate-100 text-slate-500 cursor-default'
                              : 'bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          {isActive ? 'Loaded' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateScenario(s.id)}
                          aria-label={`Duplicate ${s.name}`}
                          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded border border-slate-200"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(s.id);
                            setEditName(s.name);
                            setEditDesc(s.description);
                            setEditMultiplier(s.demandMultiplier);
                          }}
                          aria-label={`Edit ${s.name}`}
                          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded border border-slate-200"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {!s.isBaseline && (
                          <button
                            type="button"
                            onClick={() => deleteScenario(s.id)}
                            aria-label={`Delete ${s.name}`}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-slate-200"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold text-slate-700">Compare up to 4 scenarios:</span>
              {scenarios.map((s) => (
                <label key={s.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={compareIds.includes(s.id)}
                    onChange={() => toggleCompareId(s.id)}
                  />
                  <span>{s.fileTag}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="border border-slate-200 rounded-md p-4">
                <h3 className="text-xs font-semibold text-slate-800 mb-3">
                  Orders, Finished Goods & WIP Comparison (Units)
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={compareChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="Firm Orders" fill="#0F172A" />
                      <Bar dataKey="FG" fill="#0284C7" />
                      <Bar dataKey="WIP" fill="#64748B" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="border border-slate-200 rounded-md p-4">
                <h3 className="text-xs font-semibold text-slate-800 mb-3">
                  Reputation & Cash Position ($k)
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={compareChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="Reputation" fill="#16A34A" />
                      <Bar dataKey="Cash ($k)" fill="#D97706" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-md">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-2.5 px-3 font-semibold">Scenario</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Reputation</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Cash</th>
                    <th className="py-2.5 px-3 font-semibold text-right">YTD Profit</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Total WIP</th>
                    <th className="py-2.5 px-3 font-semibold text-right">W1 Stock</th>
                    <th className="py-2.5 px-3 font-semibold">Release / Batch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {comparedScenarios.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{s.name}</td>
                      <td className="py-2.5 px-3 font-mono-num text-right">{s.reputation}</td>
                      <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(s.cash)}</td>
                      <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(s.profitYtd)}</td>
                      <td className="py-2.5 px-3 font-mono-num text-right">
                        {s.products.reduce((a, p) => a + p.wip, 0)}
                      </td>
                      <td className="py-2.5 px-3 font-mono-num text-right">
                        {s.materials.find((m) => m.id === 'W1')?.stock ?? 0}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {s.productionPolicies.materialReleaseMode} · Batch {s.productionPolicies.minProductionBatch}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <FidelityNote
          tag="enhanced"
          text="Demonstration scenarios other than adv200.mcb contain illustrative frontend states designed to highlight MICSS operational dynamics (bottlenecks, Murphy supplier delays, material shortages, and TOC flow policies)."
        />
      </div>
    </div>
  );
};
