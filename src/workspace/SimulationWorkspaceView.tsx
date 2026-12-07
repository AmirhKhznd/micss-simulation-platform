import React from 'react';
import { ArrowRight, Download, Play, Pause, RotateCcw, StepForward } from 'lucide-react';
import { useMicss } from '../state/MicssContext';
import {
  calculateProductThroughputPerUnit,
  formatCurrency,
  formatMinutesToHHMM,
} from '../utils/calculations';
import { FidelityNote } from '../components/common/FidelityNote';

export const SimulationWorkspaceView: React.FC = () => {
  const {
    activeScenario,
    scenarios,
    selectScenario,
    simStatus,
    simSpeed,
    setSimSpeed,
    runSimulation,
    pauseSimulation,
    resetSimulation,
    stepSimulationDay,
    navigateToViewScreen,
  } = useMicss();

  const totalFirmOrders = activeScenario.products.reduce((a, p) => a + p.firmOrders, 0);
  const totalWip = activeScenario.products.reduce((a, p) => a + p.wip, 0);
  const totalFg = activeScenario.products.reduce((a, p) => a + p.fg, 0);
  const totalCommittedMins = activeScenario.workCenterLoads.reduce((a, l) => a + l.committedMinutes, 0);
  const totalQueuedMins = activeScenario.workCenterLoads.reduce((a, l) => a + l.queuedMinutes, 0);
  const totalStockUnits = activeScenario.materials.reduce((a, m) => a + m.stock, 0);
  const totalOnOrderUnits = activeScenario.materials.reduce((a, m) => a + m.onOrder, 0);
  const avgThroughputUnit =
    activeScenario.products.reduce((a, p) => a + calculateProductThroughputPerUnit(p), 0) /
    activeScenario.products.length;

  return (
    <div className="space-y-5">
      {/* Simulation Overview & Controls */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="max-w-2xl">
            <h2 className="text-base font-semibold text-slate-900">
              {activeScenario.name}
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {activeScenario.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="text-xs text-slate-600">
              Scenario:
              <select
                aria-label="Active demonstration scenario"
                value={activeScenario.id}
                onChange={(e) => selectScenario(e.target.value)}
                className="ml-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white font-medium"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <a
              href="/micss-project.zip"
              download="micss-project.zip"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-sky-700" />
              Download Project (.zip)
            </a>
          </div>
        </div>

        {/* Interactive Demonstration Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-md p-4">
          <div className="flex flex-wrap items-center gap-2">
            {simStatus === 'Running' ? (
              <button
                type="button"
                onClick={pauseSimulation}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 rounded-md hover:bg-amber-700"
              >
                <Pause className="w-3.5 h-3.5" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={runSimulation}
                disabled={simStatus === 'Ended'}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800 disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                {activeScenario.clockDate === '01/01/98' ? 'Start Demo Run' : 'Resume'}
              </button>
            )}

            <button
              type="button"
              onClick={stepSimulationDay}
              disabled={simStatus === 'Ended'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100 disabled:opacity-50"
            >
              <StepForward className="w-3.5 h-3.5 text-sky-700" />
              Step Forward (+1 Work Day)
            </button>

            <button
              type="button"
              onClick={resetSimulation}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Scenario
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-600 font-medium">Demo Speed:</span>
            {([1, 2, 5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSimSpeed(sp)}
                className={`px-2.5 py-1 font-mono-num rounded ${
                  simSpeed === sp
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>

        <FidelityNote
          tag="enhanced"
          text="Frontend demonstration controls step the simulation clock and update WIP, Finished Goods, Material Stock, and Cash using local illustrative rules so you can explore the MICSS feedback loops without a backend engine."
        />
      </section>

      {/* Company-Wide Impact Flow: Marketing -> Production -> Purchasing -> Finance */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Company-Wide Operational Flow (Marketing → Production → Purchasing → Finance)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Conceptual cross-functional impact model connecting the four original MICSS views
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* 1. Marketing */}
          <div className="border border-slate-200 rounded-md p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-sky-800">01. Marketing & Demand</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-slate-500">Firm Orders</div>
                  <div className="text-base font-mono-num font-bold text-slate-900">{totalFirmOrders}</div>
                </div>
                <div>
                  <div className="text-slate-500">FG Stock</div>
                  <div className="text-base font-mono-num font-bold text-sky-800">{totalFg}</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                QLT and Price changes shift incoming demand inversely; missed delivery dates erode Reputation ({activeScenario.reputation}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToViewScreen('marketing', 'main')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900 pt-2 border-t border-slate-100"
            >
              Open Marketing View <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2. Production */}
          <div className="border border-slate-200 rounded-md p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-sky-800">02. Production Floor</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-slate-500">Total WIP</div>
                  <div className="text-base font-mono-num font-bold text-slate-900">{totalWip}</div>
                </div>
                <div>
                  <div className="text-slate-500">Committed Load</div>
                  <div className="text-base font-mono-num font-bold text-slate-900">{formatMinutesToHHMM(totalCommittedMins)}</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Release policy ({activeScenario.productionPolicies.materialReleaseMode}) and batching ({activeScenario.productionPolicies.minProductionBatch}u) govern queued load ({formatMinutesToHHMM(totalQueuedMins)}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToViewScreen('production', 'main')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900 pt-2 border-t border-slate-100"
            >
              Open Production View <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 3. Purchasing */}
          <div className="border border-slate-200 rounded-md p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-sky-800">03. Purchasing & Supply</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-slate-500">Raw Stock</div>
                  <div className="text-base font-mono-num font-bold text-slate-900">{totalStockUnits.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-slate-500">On Order</div>
                  <div className="text-base font-mono-num font-bold text-sky-800">{totalOnOrderUnits.toLocaleString()}</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Shop consumption drains W1–W3; supplier lead times (Abc 44d+ vs. Fast 3d) and reorder points prevent floor starvation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToViewScreen('purchasing', 'main')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900 pt-2 border-t border-slate-100"
            >
              Open Purchasing View <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4. Finance */}
          <div className="border border-slate-200 rounded-md p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-sky-800">04. Finance & Cash</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-slate-500">Cash Position</div>
                  <div className={`text-base font-mono-num font-bold ${activeScenario.cash < 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {formatCurrency(activeScenario.cash)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Avg Throughput</div>
                  <div className="text-base font-mono-num font-bold text-emerald-700">
                    {formatCurrency(avgThroughputUnit, 2)}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                20-day supplier terms vs. 30-day client receipts pressure cash and credit-line interest until shipments accelerate.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToViewScreen('finance', 'main')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900 pt-2 border-t border-slate-100"
            >
              Open Finance View <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
