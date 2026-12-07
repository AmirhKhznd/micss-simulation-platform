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
import { useMicss } from '../../state/MicssContext';
import {
  PRODUCT_ROUTINGS,
  WORK_CENTER_META,
  WORK_ORDER_DIAGRAMS,
} from '../../data/adv200Baseline';
import { ProductId, WorkCenterId } from '../../types/micss';
import { formatMinutesToHHMM } from '../../utils/calculations';
import { FidelityNote } from '../../components/common/FidelityNote';
import { MasterProductionScheduleView } from '../shared/MasterProductionScheduleView';

export const ProductionInformationScreens: React.FC = () => {
  const {
    activeSubScreen,
    activeScenario,
    selectedWorkOrder,
    setSelectedWorkOrder,
  } = useMicss();

  const [utilizationMonth, setUtilizationMonth] = useState<'december' | 'november'>('december');
  const [roughCutWeeks, setRoughCutWeeks] = useState<number>(4);

  if (activeSubScreen === 'mps') {
    return <MasterProductionScheduleView />;
  }

  if (activeSubScreen === 'machineInfo') {
    const rows = (Object.keys(PRODUCT_ROUTINGS) as ProductId[]).flatMap((pid) =>
      PRODUCT_ROUTINGS[pid].steps.map((step) => ({
        product: pid,
        workCenter: step.workCenter,
        jobId: step.jobId,
        minutesPerUnit: step.minutesPerUnit,
        dispatchPolicy: activeScenario.productionPolicies.machinePolicies[step.workCenter].dispatchPolicy,
        woAcceptance: activeScenario.productionPolicies.machinePolicies[step.workCenter].woAcceptance,
        fidelity: step.fidelity,
      }))
    );

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Machine Information</h2>
          <p className="text-xs text-slate-500">
            Tasks performed per product, processing time per part, and active machine operating policies
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md max-h-[540px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Work Center</th>
                <th className="py-2.5 px-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold">Task</th>
                <th className="py-2.5 px-3 font-semibold text-right">Time / Part (min)</th>
                <th className="py-2.5 px-3 font-semibold">Dispatch Policy</th>
                <th className="py-2.5 px-3 font-semibold">WO Acceptance</th>
                <th className="py-2.5 px-3 font-semibold">Source Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, i) => (
                <tr key={`${r.product}-${r.jobId}-${i}`} className="hover:bg-slate-50">
                  <td className="py-2 px-3 font-semibold text-slate-900">{r.workCenter}</td>
                  <td className="py-2 px-3 font-semibold">{r.product}</td>
                  <td className="py-2 px-3 font-mono-num">{r.jobId}</td>
                  <td className="py-2 px-3 font-mono-num text-right">{r.minutesPerUnit}</td>
                  <td className="py-2 px-3">{r.dispatchPolicy}</td>
                  <td className="py-2 px-3">{r.woAcceptance}</td>
                  <td className="py-2 px-3 text-slate-500">
                    {r.fidelity === 'original' ? 'Documented' : 'Inferred'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'machinesUtilization') {
    const chartData = activeScenario.utilization.map((u) => ({
      name: u.workCenter,
      Prod: u[utilizationMonth].prod,
      Setup: u[utilizationMonth].setup,
      Break: u[utilizationMonth].breakTime,
      Idle: u[utilizationMonth].idle,
    }));

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Machines Utilization (Rolling 2-Month Window)
            </h2>
            <p className="text-xs text-slate-500">
              Percentage of work time across Production, Setup, Break, and Idle (Figure B.9, p. 289)
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            <button
              type="button"
              onClick={() => setUtilizationMonth('december')}
              className={`px-3 py-1 text-xs font-medium rounded ${
                utilizationMonth === 'december' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              December
            </button>
            <button
              type="button"
              onClick={() => setUtilizationMonth('november')}
              className={`px-3 py-1 text-xs font-medium rounded ${
                utilizationMonth === 'november' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              November
            </button>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis unit="%" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Prod" stackId="a" fill="#16A34A" />
              <Bar dataKey="Setup" stackId="a" fill="#D97706" />
              <Bar dataKey="Break" stackId="a" fill="#DC2626" />
              <Bar dataKey="Idle" stackId="a" fill="#CBD5E1" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2 px-3 font-semibold" rowSpan={2}>Work Center</th>
                <th className="py-2 px-3 font-semibold text-center border-l border-slate-200" colSpan={4}>December (%)</th>
                <th className="py-2 px-3 font-semibold text-center border-l border-slate-200" colSpan={4}>November (%)</th>
              </tr>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-1.5 px-2.5 text-right border-l border-slate-200">Prod.</th>
                <th className="py-1.5 px-2.5 text-right">Setup</th>
                <th className="py-1.5 px-2.5 text-right">Break</th>
                <th className="py-1.5 px-2.5 text-right">Idle</th>
                <th className="py-1.5 px-2.5 text-right border-l border-slate-200">Prod.</th>
                <th className="py-1.5 px-2.5 text-right">Setup</th>
                <th className="py-1.5 px-2.5 text-right">Break</th>
                <th className="py-1.5 px-2.5 text-right">Idle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.utilization.map((u) => (
                <tr key={u.workCenter} className="hover:bg-slate-50">
                  <td className="py-2 px-3 font-bold text-slate-900">{u.workCenter}</td>
                  <td className="py-2 px-2.5 font-mono-num text-right border-l border-slate-100 font-semibold text-emerald-700">{u.december.prod.toFixed(1)}%</td>
                  <td className="py-2 px-2.5 font-mono-num text-right text-amber-700">{u.december.setup.toFixed(1)}%</td>
                  <td className="py-2 px-2.5 font-mono-num text-right text-red-700">{u.december.breakTime.toFixed(1)}%</td>
                  <td className="py-2 px-2.5 font-mono-num text-right text-slate-500">{u.december.idle.toFixed(1)}%</td>
                  <td className="py-2 px-2.5 font-mono-num text-right border-l border-slate-100 font-semibold text-emerald-700">{u.november.prod.toFixed(1)}%</td>
                  <td className="py-2 px-2.5 font-mono-num text-right text-amber-700">{u.november.setup.toFixed(1)}%</td>
                  <td className="py-2 px-2.5 font-mono-num text-right text-red-700">{u.november.breakTime.toFixed(1)}%</td>
                  <td className="py-2 px-2.5 font-mono-num text-right text-slate-500">{u.november.idle.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'machinesTotalLoad') {
    const chartData = activeScenario.workCenterLoads.map((l) => ({
      name: l.workCenter,
      'Committed (hrs)': Number((l.committedMinutes / 60).toFixed(2)),
      'Queued (hrs)': Number((l.queuedMinutes / 60).toFixed(2)),
    }));

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Machines Total Load (in hours)</h2>
          <p className="text-xs text-slate-500">
            Compares Time to Finish Existing WO (committed MPS hours) vs. Time to Finish Available Work (physically queued hours)
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" unit="h" tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={40} />
              <Tooltip contentStyle={{ fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Committed (hrs)" fill="#DC2626" radius={[0, 3, 3, 0]} />
              <Bar dataKey="Queued (hrs)" fill="#16A34A" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Work Center</th>
                <th className="py-2.5 px-3 font-semibold text-right">Time to Finish Existing WO</th>
                <th className="py-2.5 px-3 font-semibold text-right">Time to Finish Available Work</th>
                <th className="py-2.5 px-3 font-semibold text-right">Upstream / Unreleased Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.workCenterLoads.map((l) => (
                <tr key={l.workCenter}>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{l.workCenter}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right text-red-700 font-semibold">
                    {formatMinutesToHHMM(l.committedMinutes)}
                  </td>
                  <td className="py-2.5 px-3 font-mono-num text-right text-emerald-700 font-semibold">
                    {formatMinutesToHHMM(l.queuedMinutes)}
                  </td>
                  <td className="py-2.5 px-3 font-mono-num text-right text-slate-600">
                    {formatMinutesToHHMM(Math.max(0, l.committedMinutes - l.queuedMinutes))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'workOrderStatus') {
    const diagram = WORK_ORDER_DIAGRAMS[selectedWorkOrder] ?? WORK_ORDER_DIAGRAMS.W62;
    const primarySteps = diagram.steps.filter((s) => s.branch === 'primary');
    const secondarySteps = diagram.steps.filter((s) => s.branch === 'secondary');
    const mergeSteps = diagram.steps.filter((s) => s.branch === 'merge');

    const renderStepNode = (step: (typeof diagram.steps)[number]) => (
      <div
        key={step.jobId}
        className={`relative border rounded-md p-2.5 w-36 shrink-0 ${
          step.isActiveHere
            ? 'bg-fuchsia-50 border-fuchsia-500 ring-1 ring-fuchsia-400'
            : 'bg-amber-50/40 border-slate-300'
        }`}
      >
        {/* 4-corner MICSS counters (Figure B.10, p. 289-290) */}
        <div className="flex justify-between text-[11px] font-mono-num mb-1.5">
          <span title="Upper-left: Units yet to be processed" className="px-1.5 py-0.5 bg-white border border-slate-300 rounded-xs font-semibold text-slate-900">
            {step.yetToProcess}
          </span>
          <span
            title="Upper-right: Unused in original MICSS"
            className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded-xs text-slate-400"
          >
            —
          </span>
        </div>

        <div className="text-center py-1">
          <div className="text-xs font-mono-num font-bold text-slate-900">{step.jobId}</div>
          <div className="text-xs font-semibold text-slate-700">{step.workCenter}</div>
          {step.isActiveHere && (
            <div className="text-[10px] font-semibold text-fuchsia-800 mt-0.5">Active Location</div>
          )}
        </div>

        <div className="flex justify-between text-[11px] font-mono-num mt-1.5">
          <span title="Lower-left: Units processable with current queued inventory" className="px-1.5 py-0.5 bg-white border border-slate-300 rounded-xs text-sky-800 font-semibold">
            {step.queuedAvailable}
          </span>
          <span title="Lower-right: Completed units" className="px-1.5 py-0.5 bg-white border border-slate-300 rounded-xs text-emerald-700 font-semibold">
            {step.completed}
          </span>
        </div>
      </div>
    );

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              WO Diagram — Logical Flow for Work Order {diagram.wo} ({diagram.product})
            </h2>
            <p className="text-xs text-slate-500">
              Logical WIP movement across routing steps (distinct from physical shop floor layout) · Total Order Qty: {diagram.totalQty}
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            WO:
            <select
              value={diagram.wo}
              onChange={(e) => setSelectedWorkOrder(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-mono-num border border-slate-300 rounded-md bg-white"
            >
              {Object.keys(WORK_ORDER_DIAGRAMS).map((wo) => (
                <option key={wo} value={wo}>
                  {wo} ({WORK_ORDER_DIAGRAMS[wo].product})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* 4-Corner Counter Key */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-md p-3">
          <div><span className="font-semibold text-slate-900">Upper-left:</span> Yet to be processed</div>
          <div><span className="font-semibold text-sky-800">Lower-left:</span> Queued & processable</div>
          <div><span className="font-semibold text-emerald-700">Lower-right:</span> Completed units</div>
          <div><span className="font-semibold text-slate-500">Upper-right:</span> Unused in original MICSS</div>
        </div>

        {/* Logical Routing Diagram */}
        <div className="overflow-x-auto border border-slate-200 rounded-md p-5 bg-slate-50/40">
          <div className="min-w-[680px] flex items-center gap-4">
            <div className="space-y-4">
              {/* Primary Branch */}
              <div className="flex items-center gap-2.5">
                <div className="px-3 py-2 bg-slate-900 text-white text-xs font-bold rounded-md shrink-0">
                  {diagram.materials[0]?.id}
                </div>
                {primarySteps.map((s) => (
                  <React.Fragment key={s.jobId}>
                    <span className="text-slate-400">→</span>
                    {renderStepNode(s)}
                  </React.Fragment>
                ))}
              </div>

              {/* Secondary Branch (if present) */}
              {secondarySteps.length > 0 && (
                <div className="flex items-center gap-2.5">
                  <div className="px-3 py-2 bg-slate-900 text-white text-xs font-bold rounded-md shrink-0">
                    {diagram.materials[1]?.id ?? 'W2'}
                  </div>
                  {secondarySteps.map((s) => (
                    <React.Fragment key={s.jobId}>
                      <span className="text-slate-400">→</span>
                      {renderStepNode(s)}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>

            {/* Merge Operations (AS -> PK -> Product) */}
            <div className="flex items-center gap-2.5 pl-2 border-l-2 border-slate-300">
              {mergeSteps.map((s) => (
                <React.Fragment key={s.jobId}>
                  <span className="text-slate-400">→</span>
                  {renderStepNode(s)}
                </React.Fragment>
              ))}
              <span className="text-slate-400">→</span>
              <div className="px-3.5 py-2.5 bg-sky-700 text-white text-sm font-bold rounded-md shrink-0">
                {diagram.product}
              </div>
            </div>
          </div>
        </div>

        <FidelityNote
          tag="original"
          text="Work Order W62 (Product B2) preserves the exact corner counters and active fuchsia AS highlight shown in Figure B.10 (p. 290): AS J27 has 25 yet to process, 25 queued, 95 completed; PK J26 has 120 yet to process, 95 queued, 0 completed; upper-right corner left unused per source."
        />
      </div>
    );
  }

  if (activeSubScreen === 'productionTimes') {
    const data = activeScenario.products.map((p) => ({
      product: p.id,
      minutes: p.pureProcessingMinutes,
    }));

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Production Times</h2>
          <p className="text-xs text-slate-500">
            Total pure processing time in minutes per unit across all routing operations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3 font-semibold">Product</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Pure Processing Time (min)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Hours / Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((d) => (
                  <tr key={d.product}>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{d.product}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right font-semibold">{d.minutes} min</td>
                    <td className="py-2.5 px-3 font-mono-num text-right text-slate-600">
                      {(d.minutes / 60).toFixed(2)} hrs
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="h-64 w-full border border-slate-200 rounded-md p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="product" tick={{ fontSize: 12 }} />
                <YAxis unit="m" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ fontSize: '12px' }} />
                <Bar dataKey="minutes" name="Pure Processing (min)" fill="#0F172A" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'roughCutCapacity') {
    const scale = roughCutWeeks / 4;
    const expectedOutput = activeScenario.products.map((p) => ({
      product: p.id,
      expectedUnits: Math.round(p.avgMonthlyUnitsLastYear * scale * activeScenario.demandMultiplier),
    }));
    const wcProfiles = activeScenario.utilization.map((u) => ({
      workCenter: u.workCenter,
      predictedLoadPct: Math.min(98, Math.round((u.december.prod + u.december.setup) * activeScenario.demandMultiplier)),
      role: WORK_CENTER_META[u.workCenter].role,
    }));

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Rough Cut Capacity</h2>
            <p className="text-xs text-slate-500">
              Historical-trend estimates of expected product output and predicted work-center activity
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            Future Window:
            <select
              value={roughCutWeeks}
              onChange={(e) => setRoughCutWeeks(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value={2}>Next 2 Weeks</option>
              <option value={4}>Next 4 Weeks (1 Month)</option>
              <option value={8}>Next 8 Weeks (2 Months)</option>
              <option value={12}>Next 12 Weeks (Quarter)</option>
            </select>
          </label>
        </div>

        <div className="bg-amber-50/70 border border-amber-200 rounded-md px-3.5 py-2 text-xs text-amber-900">
          Estimate Notice (p. 290): Expected output and work-center activity profiles below are estimates derived from historical trends.
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-800">
              Expected Product Output ({roughCutWeeks}-Week Estimate)
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2 px-3 font-semibold">Product</th>
                  <th className="py-2 px-3 font-semibold text-right">Est. Output (Units)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expectedOutput.map((e) => (
                  <tr key={e.product}>
                    <td className="py-2 px-3 font-semibold">{e.product}</td>
                    <td className="py-2 px-3 font-mono-num text-right">~{e.expectedUnits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-slate-200 rounded-md overflow-hidden">
            <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-800">
              Predicted Work Center Activity Profile
            </div>
            <div className="p-3 space-y-2.5">
              {wcProfiles.map((w) => (
                <div key={w.workCenter} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-800">{w.workCenter}</span>
                    <span className="font-mono-num text-slate-700">~{w.predictedLoadPct}% est. activity</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className={`h-full rounded-xs ${
                        w.predictedLoadPct >= 85 ? 'bg-red-600' : w.predictedLoadPct >= 65 ? 'bg-amber-600' : 'bg-sky-700'
                      }`}
                      style={{ width: `${w.predictedLoadPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'woLeadTimeStats') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">WO Lead Time Statistics</h2>
          <p className="text-xs text-slate-500">
            Average elapsed time from material release into production until finished order completion (p. 290)
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold text-right">Average Lead Time (Hours)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Standard Deviation (Hours)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Pure Processing (Min)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Queue & Wait Ratio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.products.map((p) => {
                const pureHours = p.pureProcessingMinutes / 60;
                const waitRatio = (((p.avgLeadTimeHours - pureHours) / p.avgLeadTimeHours) * 100).toFixed(1);
                return (
                  <tr key={p.id}>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{p.id}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right font-semibold">{p.avgLeadTimeHours} hrs</td>
                    <td className="py-2.5 px-3 font-mono-num text-right text-slate-700">± {p.leadTimeStdDevHours} hrs</td>
                    <td className="py-2.5 px-3 font-mono-num text-right text-slate-600">{p.pureProcessingMinutes} min</td>
                    <td className="py-2.5 px-3 font-mono-num text-right text-amber-700">{waitRatio}% wait/queue</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <FidelityNote
          tag="original"
          text="A1 average lead time of 163 hours is documented on p. 290; comparative figures for A2–C2 and standard deviations are illustrative."
        />
      </div>
    );
  }

  if (activeSubScreen === 'allProductsRouting') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">All Products Routing</h2>
          <p className="text-xs text-slate-500">
            Logical manufacturing sequence showing raw materials (W1–W3), work centers, task IDs (J-numbers), and unit minutes (Figure B.12, p. 292)
          </p>
        </div>

        <div className="space-y-4">
          {(Object.keys(PRODUCT_ROUTINGS) as ProductId[]).map((pid) => {
            const routing = PRODUCT_ROUTINGS[pid];
            const primary = routing.steps.filter((s) => s.branch === 'primary');
            const secondary = routing.steps.filter((s) => s.branch === 'secondary');
            const merge = routing.steps.filter((s) => s.branch === 'merge');

            return (
              <div key={pid} className="border border-slate-200 rounded-md p-4 space-y-3 bg-slate-50/40">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">Product {pid}</span>
                    <span className="text-xs text-slate-500">
                      Materials: {routing.materials.join(' + ')}
                    </span>
                  </div>
                  <span className="text-xs font-mono-num text-slate-600">
                    Total Pure Time: {routing.steps.reduce((a, b) => a + b.minutesPerUnit, 0)} min/unit
                  </span>
                </div>

                <div className="overflow-x-auto pb-1">
                  <div className="min-w-[600px] flex items-center gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1.5 bg-slate-900 text-white text-xs font-bold rounded">
                          {pid === 'A2' ? 'W1 + W2' : routing.materials[0]}
                        </span>
                        {primary.map((s) => (
                          <React.Fragment key={s.jobId}>
                            <span className="text-slate-400">→</span>
                            <div className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs min-w-[74px]">
                              <div className="font-mono-num font-bold text-slate-900">{s.jobId}</div>
                              <div className="text-slate-700">{s.workCenter} · {s.minutesPerUnit}m</div>
                            </div>
                          </React.Fragment>
                        ))}
                      </div>

                      {secondary.length > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1.5 bg-slate-900 text-white text-xs font-bold rounded">
                            {routing.materials[1] ?? 'W3'}
                          </span>
                          {secondary.map((s) => (
                            <React.Fragment key={s.jobId}>
                              <span className="text-slate-400">→</span>
                              <div className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs min-w-[74px]">
                                <div className="font-mono-num font-bold text-slate-900">{s.jobId}</div>
                                <div className="text-slate-700">{s.workCenter} · {s.minutesPerUnit}m</div>
                              </div>
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pl-2 border-l-2 border-slate-300">
                      {merge.map((s) => (
                        <React.Fragment key={s.jobId}>
                          <span className="text-slate-400">→</span>
                          <div className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs min-w-[74px]">
                            <div className="font-mono-num font-bold text-slate-900">{s.jobId}</div>
                            <div className="text-slate-700">{s.workCenter} · {s.minutesPerUnit}m</div>
                          </div>
                        </React.Fragment>
                      ))}
                      <span className="text-slate-400">→</span>
                      <span className="px-3 py-1.5 bg-sky-700 text-white text-xs font-bold rounded">
                        {pid}
                      </span>
                    </div>
                  </div>
                </div>

                {routing.fidelityNote && (
                  <p className="text-[11px] text-amber-800">{routing.fidelityNote}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
};
