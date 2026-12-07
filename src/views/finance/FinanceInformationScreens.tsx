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
import { FileText } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { ProductId } from '../../types/micss';
import {
  calculatePnlTotals,
  calculateProductCostAnalysis,
  calculateProductThroughputPerUnit,
  calculateStandardEva,
  formatCurrency,
} from '../../utils/calculations';
import { FidelityNote } from '../../components/common/FidelityNote';

export const FinanceInformationScreens: React.FC = () => {
  const { activeSubScreen, activeScenario, setActiveSubScreen } = useMicss();
  const [costProduct, setCostProduct] = useState<ProductId>('A1');
  const [waccPct, setWaccPct] = useState<number>(10);

  if (activeSubScreen === 'productCostAnalysis') {
    const product = activeScenario.products.find((p) => p.id === costProduct) ?? activeScenario.products[0];
    const analysis = calculateProductCostAnalysis(product);

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Product Cost Analysis — {product.id}
          </h2>
          <p className="text-xs text-slate-500">
            Standard cost accounting breakdown (Figure B.30, p. 307) · Live-linked to Marketing selling prices
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Left Product Selector List matching Figure B.30 */}
          <div className="md:col-span-3 border border-slate-200 rounded-md divide-y divide-slate-100">
            {activeScenario.products.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setCostProduct(p.id)}
                className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  p.id === product.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {p.id} — {formatCurrency(p.price)}
              </button>
            ))}
          </div>

          <div className="md:col-span-9 border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse text-sm">
              <tbody>
                <tr className="border-b border-slate-200 bg-slate-50/70">
                  <td className="py-2.5 px-4 font-semibold text-slate-900">Sale price</td>
                  <td className="py-2.5 px-4 font-mono-num text-right font-bold text-slate-900">
                    {formatCurrency(analysis.salePrice, 2)}
                  </td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 px-4 pl-8 text-slate-600">Standard material consumption</td>
                  <td className="py-2 px-4 font-mono-num text-right">
                    {formatCurrency(analysis.standardMaterialConsumption, 2)}
                  </td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 px-4 pl-8 text-slate-600">Direct labor</td>
                  <td className="py-2 px-4 font-mono-num text-right">
                    {formatCurrency(analysis.directLabor, 2)}
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-2 px-4 pl-8 text-slate-600">Indirect cost (overhead)</td>
                  <td className="py-2 px-4 font-mono-num text-right">
                    {formatCurrency(analysis.indirectCost, 2)}
                  </td>
                </tr>
                <tr className="border-b border-slate-200 bg-slate-50/40">
                  <td className="py-2.5 px-4 font-semibold text-slate-800">Total standard cost</td>
                  <td className="py-2.5 px-4 font-mono-num text-right font-semibold">
                    {formatCurrency(analysis.totalStandardCost, 2)}
                  </td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2.5 px-4 font-semibold text-slate-900">Profit per product unit</td>
                  <td
                    className={`py-2.5 px-4 font-mono-num text-right font-bold ${
                      analysis.profitPerUnit < 0 ? 'text-red-700' : 'text-emerald-700'
                    }`}
                  >
                    {formatCurrency(analysis.profitPerUnit, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">Marginal profit percentage</td>
                  <td className="py-2.5 px-4 font-mono-num text-right font-bold text-slate-900">
                    {analysis.marginalProfitPct.toFixed(2)}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'productsThroughputSummary') {
    const rows = activeScenario.products.map((p) => ({
      product: p.id,
      price: p.price,
      materialCost: p.materialCost,
      throughput: calculateProductThroughputPerUnit(p),
    }));

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Products Throughput Summary</h2>
          <p className="text-xs text-slate-500">
            Theory of Constraints Throughput per unit = Selling Price − Raw Material Cost alone (Figure B.31, p. 306–307)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3 font-semibold">Product</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Selling Price</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Raw Material Cost</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Throughput / Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.product}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{r.product}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(r.price, 2)}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right text-slate-600">{formatCurrency(r.materialCost, 2)}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right font-bold text-emerald-700">
                      {r.throughput.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="h-64 w-full border border-slate-200 rounded-md p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="product" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${v}`} />
                <Tooltip formatter={(val) => formatCurrency(Number(val ?? 0), 2)} contentStyle={{ fontSize: '12px' }} />
                <Bar dataKey="throughput" name="Throughput ($/unit)" fill="#16A34A" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'marginalProfitsSummary') {
    const rows = activeScenario.products.map((p) => ({
      product: p.id,
      ...calculateProductCostAnalysis(p),
    }));

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Marginal Profits Summary</h2>
          <p className="text-xs text-slate-500">Standard unit profit and marginal profit percentage across all six products</p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold text-right">Sale Price</th>
                <th className="py-2.5 px-3 font-semibold text-right">Total Standard Cost</th>
                <th className="py-2.5 px-3 font-semibold text-right">Profit / Unit</th>
                <th className="py-2.5 px-3 font-semibold text-right">Marginal Profit %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.product}>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{r.product}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(r.salePrice, 2)}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(r.totalStandardCost, 2)}</td>
                  <td className={`py-2.5 px-3 font-mono-num text-right font-semibold ${r.profitPerUnit < 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                    {formatCurrency(r.profitPerUnit, 2)}
                  </td>
                  <td className="py-2.5 px-3 font-mono-num text-right font-semibold">{r.marginalProfitPct.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'currentYearReport' || activeSubScreen === 'lastYearReport') {
    const isCurrent = activeSubScreen === 'currentYearReport';
    const pnl = isCurrent ? activeScenario.pnlCurrentYear : activeScenario.pnlLastYear;
    const totals = calculatePnlTotals(pnl);
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isCurrent ? 'Current Year Financial Report (YTD)' : 'Last Year Financial Report'}
            </h2>
            <p className="text-xs text-slate-500">
              Period {pnl.fromDate} to {pnl.toDate}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSubScreen('main')}
            className="text-xs font-medium text-sky-700 hover:text-sky-900"
          >
            Back to Main P&L
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="border border-slate-200 rounded-md p-3.5">
            <div className="text-xs text-slate-500">Sales</div>
            <div className="text-lg font-mono-num font-bold text-slate-900 mt-1">{formatCurrency(pnl.sales)}</div>
          </div>
          <div className="border border-slate-200 rounded-md p-3.5">
            <div className="text-xs text-slate-500">Production Cost</div>
            <div className="text-lg font-mono-num font-bold text-slate-900 mt-1">{formatCurrency(totals.productionCost)}</div>
          </div>
          <div className="border border-slate-200 rounded-md p-3.5">
            <div className="text-xs text-slate-500">Gross Profit</div>
            <div className="text-lg font-mono-num font-bold text-slate-900 mt-1">{formatCurrency(totals.grossProfit)}</div>
          </div>
          <div className="border border-slate-200 rounded-md p-3.5">
            <div className="text-xs text-slate-500">Net Profit</div>
            <div className={`text-lg font-mono-num font-bold mt-1 ${totals.netProfit < 0 ? 'text-red-700' : 'text-emerald-700'}`}>
              {formatCurrency(totals.netProfit)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'contractCostAnalysis' || activeSubScreen === 'contractsThroughputSummary') {
    const title =
      activeSubScreen === 'contractCostAnalysis'
        ? 'Contract Cost Analysis'
        : 'Contracts Throughput Summary';
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">Long-term contract profitability & TOC throughput</p>
        </div>
        <div className="py-10 text-center border border-dashed border-slate-200 rounded-md space-y-2">
          <FileText className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="text-sm font-semibold text-slate-800">
            No Active Long-Term Contracts in {activeScenario.fileTag}
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            As documented in Appendix B (p. 282), ADV200 has no long-term recurring contracts in the baseline scenario.
          </p>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'evaMeasurement') {
    const pnlTotals = calculatePnlTotals(activeScenario.pnlLastYear);
    const workingCapital = 320000;
    const evaResult = calculateStandardEva(
      pnlTotals.profitBeforeFinance,
      activeScenario.generalInfo.buildingValue,
      activeScenario.generalInfo.machineValue,
      workingCapital,
      waccPct / 100
    );

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">EVA Measurement</h2>
            <p className="text-xs text-slate-500">Economic Value Added using General Information asset base</p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            Cost of Capital (WACC %):
            <input
              type="number"
              min={1}
              max={30}
              value={waccPct}
              onChange={(e) => setWaccPct(Math.max(1, Number(e.target.value) || 10))}
              className="w-20 px-2.5 py-1 font-mono-num border border-slate-300 rounded"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="border border-slate-200 rounded-md p-3.5">
            <div className="text-xs text-slate-500">Operating Profit (EBIT / NOPAT)</div>
            <div className="text-lg font-mono-num font-bold text-red-700 mt-1">
              {formatCurrency(pnlTotals.profitBeforeFinance)}
            </div>
          </div>
          <div className="border border-slate-200 rounded-md p-3.5">
            <div className="text-xs text-slate-500">Invested Capital (Assets + WC)</div>
            <div className="text-lg font-mono-num font-bold text-slate-900 mt-1">
              {formatCurrency(evaResult.investedCapital)}
            </div>
          </div>
          <div className="border border-slate-200 rounded-md p-3.5">
            <div className="text-xs text-slate-500">Capital Charge ({waccPct}%)</div>
            <div className="text-lg font-mono-num font-bold text-slate-900 mt-1">
              {formatCurrency(evaResult.capitalCharge)}
            </div>
          </div>
          <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
            <div className="text-xs font-semibold text-slate-700">Estimated EVA</div>
            <div className={`text-lg font-mono-num font-bold mt-1 ${evaResult.eva < 0 ? 'text-red-700' : 'text-emerald-700'}`}>
              {formatCurrency(evaResult.eva)}
            </div>
          </div>
        </div>

        <FidelityNote
          tag="inferred"
          text="'EVA measurement' is listed in Figure B.29 (p. 305–306), while Appendix B omits its exact internal formula. This view uses the standard corporate finance EVA = Operating Profit − (Invested Capital × Cost of Capital) interpretation grounded in ADV200's documented Building ($1,833,917) and Machine ($885,894) values."
        />
      </div>
    );
  }

  return null;
};
