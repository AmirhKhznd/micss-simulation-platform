import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useMicss } from '../../state/MicssContext';
import { calculatePnlTotals, formatCurrency } from '../../utils/calculations';
import { FidelityNote } from '../../components/common/FidelityNote';

export const FinanceDashboard: React.FC = () => {
  const {
    activeScenario,
    financeSummaryGraphs,
    togglePnlAddedValue,
    setActiveSubScreen,
  } = useMicss();

  const [period, setPeriod] = useState<'lastYear' | 'currentYear'>('lastYear');
  const pnl = period === 'lastYear' ? activeScenario.pnlLastYear : activeScenario.pnlCurrentYear;
  const totals = calculatePnlTotals(pnl);

  const summaryChartData = [
    { name: 'Sales', amount: pnl.sales },
    { name: 'Prod. Cost', amount: totals.productionCost },
    { name: 'Gross Profit', amount: totals.grossProfit },
    { name: 'Net Profit', amount: totals.netProfit },
  ];

  const rows: { label: string; value: number; indent?: boolean; bold?: boolean; dividerTop?: boolean; highlight?: boolean }[] = [
    { label: 'Sales', value: pnl.sales, bold: true },
    { label: 'Raw materials consumed', value: pnl.rawMaterialsConsumed, indent: true },
    { label: 'Direct labor', value: pnl.directLabor, indent: true },
    { label: 'Production expenses', value: pnl.productionExpenses, indent: true },
    { label: 'Depreciation', value: pnl.depreciation, indent: true },
    { label: 'Production cost', value: totals.productionCost, bold: true, dividerTop: true },
    { label: 'Increase in FG inv.', value: pnl.increaseInFgInv, indent: true },
    { label: 'Increase in WIP', value: pnl.increaseInWip, indent: true },
    { label: 'Gross profit', value: totals.grossProfit, bold: true, dividerTop: true },
    { label: 'Marketing and sales expenses', value: pnl.marketingAndSalesExpenses, indent: true },
    { label: 'Management and general expenses', value: pnl.managementAndGeneralExpenses, indent: true },
    { label: 'Profit before finance', value: totals.profitBeforeFinance, bold: true, dividerTop: true },
    { label: 'Finance expenses', value: pnl.financeExpenses, indent: true },
    { label: 'Profit before taxes', value: totals.profitBeforeTaxes, bold: true, dividerTop: true },
    { label: 'Net profit', value: totals.netProfit, bold: true, dividerTop: true, highlight: true },
  ];

  return (
    <div className="space-y-5">
      {financeSummaryGraphs && (
        <section className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Financial Summary Graph ({pnl.fromDate} – {pnl.toDate})
            </h2>
            <p className="text-xs text-slate-500">Toggled via Status Band "Summary graphs"</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summaryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(val) => formatCurrency(Number(val ?? 0))} contentStyle={{ fontSize: '12px' }} />
                <Bar dataKey="amount" fill="#0F172A" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-bold font-display text-slate-900">Profit and Loss Statement</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              From: <span className="font-mono-num font-semibold text-slate-700">{pnl.fromDate}</span> · To:{' '}
              <span className="font-mono-num font-semibold text-slate-700">{pnl.toDate}</span> · Updates on the 1st of each calendar month
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setPeriod('lastYear')}
                className={`px-3 py-1 text-xs font-medium rounded ${
                  period === 'lastYear' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Preceding Year (1997)
              </button>
              <button
                type="button"
                onClick={() => setPeriod('currentYear')}
                className={`px-3 py-1 text-xs font-medium rounded ${
                  period === 'currentYear' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Current Year YTD
              </button>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={pnl.withAddedValue}
                onChange={(e) => togglePnlAddedValue(e.target.checked)}
                className="rounded text-sky-700"
              />
              With added value on FG and WIP
            </label>
          </div>
        </div>

        {/* Structured Accounting Table (Figure B.28, p. 305) */}
        <div className="max-w-2xl border border-slate-200 rounded-md overflow-hidden">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <th className="py-2.5 px-4 font-semibold">Line Item</th>
                <th className="py-2.5 px-4 font-semibold text-right">Amount ($)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.label}
                  className={`${r.dividerTop ? 'border-t border-slate-300' : 'border-t border-slate-100'} ${
                    r.highlight ? 'bg-slate-50' : ''
                  }`}
                >
                  <td
                    className={`py-2 px-4 ${r.indent ? 'pl-8 text-slate-600' : 'text-slate-900'} ${
                      r.bold ? 'font-semibold' : ''
                    }`}
                  >
                    {r.label}
                  </td>
                  <td
                    className={`py-2 px-4 font-mono-num text-right ${
                      r.bold ? 'font-semibold' : ''
                    } ${r.value < 0 ? 'text-red-700' : 'text-slate-900'}`}
                  >
                    {r.value.toLocaleString('en-US')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs">
          <FidelityNote
            tag="original"
            text="Faithful reconstruction of Figure B.28 (p. 305). Finance View intentionally omits Actions and Policies menus as documented."
          />
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSubScreen('productCostAnalysis')}
              className="font-medium text-sky-700 hover:text-sky-900"
            >
              Product Cost Analysis
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => setActiveSubScreen('productsThroughputSummary')}
              className="font-medium text-sky-700 hover:text-sky-900"
            >
              Products Throughput Summary
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
