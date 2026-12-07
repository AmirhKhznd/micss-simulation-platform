import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useMicss } from '../state/MicssContext';
import { HISTORICAL_MONTHLY_REVENUE, MATERIAL_CONSUMPTION_HISTORY } from '../data/adv200Baseline';
import {
  calculatePnlTotals,
  calculateProductCostAnalysis,
  calculateProductThroughputPerUnit,
  formatCurrency,
} from '../utils/calculations';

type AnalyticsTab = 'enterprise' | 'marketing' | 'production' | 'purchasing' | 'finance';

export const AnalyticsCenterView: React.FC = () => {
  const { activeScenario, navigateToViewScreen } = useMicss();
  const [tab, setTab] = useState<AnalyticsTab>('enterprise');

  const pnlTotals = calculatePnlTotals(activeScenario.pnlLastYear);

  const productData = activeScenario.products.map((p) => {
    const cost = calculateProductCostAnalysis(p);
    return {
      name: p.id,
      'Firm Orders': p.firmOrders,
      WIP: p.wip,
      FG: p.fg,
      'Throughput ($)': calculateProductThroughputPerUnit(p),
      'Unit Profit ($)': cost.profitPerUnit,
    };
  });

  const utilizationData = activeScenario.utilization.map((u) => ({
    name: u.workCenter,
    Prod: u.december.prod,
    Setup: u.december.setup,
    Break: u.december.breakTime,
    Idle: u.december.idle,
  }));

  const loadData = activeScenario.workCenterLoads.map((l) => ({
    name: l.workCenter,
    Committed: Number((l.committedMinutes / 60).toFixed(1)),
    Queued: Number((l.queuedMinutes / 60).toFixed(1)),
  }));

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Analytics & Performance Center</h2>
          <p className="text-xs text-slate-500">
            Cross-functional visual analytics complementing original MICSS Information reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md">
          {(
            [
              { id: 'enterprise', label: 'Cross-Functional' },
              { id: 'marketing', label: 'Marketing' },
              { id: 'production', label: 'Production' },
              { id: 'purchasing', label: 'Purchasing' },
              { id: 'finance', label: 'Financial' },
            ] as { id: AnalyticsTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded ${
                tab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'enterprise' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-slate-200 rounded-md p-4">
              <div className="text-xs text-slate-500">Prior-Year Sales</div>
              <div className="text-xl font-mono-num font-bold text-slate-900 mt-1">
                {formatCurrency(activeScenario.pnlLastYear.sales)}
              </div>
              <div className="text-xs text-slate-500 mt-1">Gross Profit: {formatCurrency(pnlTotals.grossProfit)}</div>
            </div>
            <div className="border border-slate-200 rounded-md p-4">
              <div className="text-xs text-slate-500">Delivery Reputation</div>
              <div className="text-xl font-mono-num font-bold text-emerald-700 mt-1">
                {activeScenario.reputation}%
              </div>
              <div className="text-xs text-slate-500 mt-1">6-month rolling average</div>
            </div>
            <div className="border border-slate-200 rounded-md p-4">
              <div className="text-xs text-slate-500">Peak Work Center Load</div>
              <div className="text-xl font-mono-num font-bold text-slate-900 mt-1">
                PK · 111:30h
              </div>
              <div className="text-xs text-slate-500 mt-1">MB Dec Prod: 71.3%</div>
            </div>
            <div className="border border-slate-200 rounded-md p-4">
              <div className="text-xs text-slate-500">Credit Line Utilized</div>
              <div className="text-xl font-mono-num font-bold text-amber-700 mt-1">
                {formatCurrency(Math.abs(Math.min(0, activeScenario.cash)))}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                of {formatCurrency(activeScenario.generalInfo.bankCreditLine)} limit
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="border border-slate-200 rounded-md p-4">
              <h3 className="text-xs font-semibold text-slate-800 mb-3">
                Product Demand vs. Inventory & WIP
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={productData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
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
                Throughput vs. Standard Unit Profit ($)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={productData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${v}`} />
                    <Tooltip formatter={(v) => formatCurrency(Number(v ?? 0), 2)} contentStyle={{ fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Throughput ($)" fill="#16A34A" />
                    <Bar dataKey="Unit Profit ($)" fill="#0284C7" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'marketing' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-semibold text-slate-800">12-Month Product Revenue Trends ($)</h3>
            <button
              type="button"
              onClick={() => navigateToViewScreen('marketing', 'salesSummaryGraph')}
              className="text-xs font-medium text-sky-700 hover:underline"
            >
              Open Original Sales Summary Graph
            </button>
          </div>
          <div className="h-80 w-full border border-slate-200 rounded-md p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={HISTORICAL_MONTHLY_REVENUE}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => formatCurrency(Number(v ?? 0))} contentStyle={{ fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="A1" stroke="#0F172A" strokeWidth={2} />
                <Line type="monotone" dataKey="B1" stroke="#0284C7" strokeWidth={2} />
                <Line type="monotone" dataKey="C1" stroke="#16A34A" strokeWidth={2} />
                <Line type="monotone" dataKey="C2" stroke="#D97706" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'production' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="border border-slate-200 rounded-md p-4">
            <h3 className="text-xs font-semibold text-slate-800 mb-3">December Machine Utilization (%)</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={utilizationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis unit="%" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Prod" stackId="u" fill="#16A34A" />
                  <Bar dataKey="Setup" stackId="u" fill="#D97706" />
                  <Bar dataKey="Break" stackId="u" fill="#DC2626" />
                  <Bar dataKey="Idle" stackId="u" fill="#CBD5E1" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-slate-200 rounded-md p-4">
            <h3 className="text-xs font-semibold text-slate-800 mb-3">Committed vs. Queued Hours</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={loadData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis unit="h" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Committed" fill="#DC2626" />
                  <Bar dataKey="Queued" fill="#16A34A" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'purchasing' && (
        <div className="space-y-4">
          <h3 className="text-xs font-semibold text-slate-800">Raw Material Consumption Trend (W1, W2, W3)</h3>
          <div className="h-72 w-full border border-slate-200 rounded-md p-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MATERIAL_CONSUMPTION_HISTORY}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="W1" stroke="#0F172A" fill="#0F172A" fillOpacity={0.12} />
                <Area type="monotone" dataKey="W2" stroke="#0284C7" fill="#0284C7" fillOpacity={0.12} />
                <Area type="monotone" dataKey="W3" stroke="#16A34A" fill="#16A34A" fillOpacity={0.12} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'finance' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-semibold text-slate-800">Product Throughput vs. Standard Accounting Profit</h3>
            <button
              type="button"
              onClick={() => navigateToViewScreen('finance', 'productsThroughputSummary')}
              className="text-xs font-medium text-sky-700 hover:underline"
            >
              Open Products Throughput Summary
            </button>
          </div>
          <div className="h-72 w-full border border-slate-200 rounded-md p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${v}`} />
                <Tooltip formatter={(v) => formatCurrency(Number(v ?? 0), 2)} contentStyle={{ fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Throughput ($)" fill="#16A34A" />
                <Bar dataKey="Unit Profit ($)" fill="#0F172A" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
