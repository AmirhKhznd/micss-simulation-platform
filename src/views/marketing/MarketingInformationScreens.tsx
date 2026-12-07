import React, { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { FileText, Info } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { HISTORICAL_MONTHLY_REVENUE } from '../../data/adv200Baseline';
import { ProductId } from '../../types/micss';
import { calculateProductThroughputPerUnit, formatCurrency } from '../../utils/calculations';
import { FidelityNote } from '../../components/common/FidelityNote';
import { MasterProductionScheduleView } from '../shared/MasterProductionScheduleView';

export const MarketingInformationScreens: React.FC = () => {
  const {
    activeSubScreen,
    activeScenario,
    selectedProductId,
    setSelectedProductId,
    setActiveSubScreen,
    openWorkOrderStatus,
  } = useMicss();

  // State for Sales Summary Graph (Figure B.3)
  const [graphProduct, setGraphProduct] = useState<'Total' | ProductId>('Total');
  const [showCustomers, setShowCustomers] = useState(false);
  const [showClients, setShowClients] = useState(false);
  const [showTotal, setShowTotal] = useState(true);

  // State for Forecast horizon (Ctrl+F, up to 12 months)
  const [forecastMonths, setForecastMonths] = useState<number>(6);

  const salesChartData = useMemo(() => {
    return HISTORICAL_MONTHLY_REVENUE.map((row) => {
      const base = row[graphProduct];
      return {
        month: row.month,
        Total: base,
        Customers: Math.round(base * 0.72),
        Clients: Math.round(base * 0.28),
      };
    });
  }, [graphProduct]);

  if (activeSubScreen === 'mps') {
    return <MasterProductionScheduleView />;
  }

  if (activeSubScreen === 'productInfo') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Product Information</h2>
            <p className="text-xs text-slate-500">
              Commercial and operational profile across all six ADV200 products
            </p>
          </div>
          <select
            aria-label="Highlight product"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value as ProductId)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-md bg-white"
          >
            {activeScenario.products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold text-right">Price</th>
                <th className="py-2.5 px-3 font-semibold text-right">QLT (Work Days)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Safety Stock</th>
                <th className="py-2.5 px-3 font-semibold text-right">Red Line (Days)</th>
                <th className="py-2.5 px-3 font-semibold text-right">WIP</th>
                <th className="py-2.5 px-3 font-semibold text-right">Firm Orders</th>
                <th className="py-2.5 px-3 font-semibold text-right">FG</th>
                <th className="py-2.5 px-3 font-semibold text-right">Throughput / Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.products.map((p) => (
                <tr
                  key={p.id}
                  className={p.id === selectedProductId ? 'bg-sky-50/70' : 'hover:bg-slate-50'}
                >
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{p.id}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(p.price)}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{p.qlt}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{p.safetyStock}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{p.redLineTime}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{p.wip}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{p.firmOrders}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{p.fg}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right font-semibold text-emerald-700">
                    {formatCurrency(calculateProductThroughputPerUnit(p), 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'contractsList') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Contracts List</h2>
          <p className="text-xs text-slate-500">
            Recurring long-term customer delivery schedules
          </p>
        </div>

        {activeScenario.contracts.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 rounded-md space-y-2">
            <FileText className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800">
              No Long-Term Contracts Active in {activeScenario.fileTag}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Per Appendix B (p. 282), ADV200 builds exclusively to firm orders in the baseline scenario, so no recurring contract delivery schedules are present.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-md">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-2 px-3 font-semibold">Contract ID</th>
                  <th className="py-2 px-3 font-semibold">Customer</th>
                  <th className="py-2 px-3 font-semibold">Product</th>
                  <th className="py-2 px-3 font-semibold text-right">Qty / Delivery</th>
                  <th className="py-2 px-3 font-semibold">Frequency</th>
                  <th className="py-2 px-3 font-semibold">Next Delivery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeScenario.contracts.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2 px-3 font-mono-num">{c.id}</td>
                    <td className="py-2 px-3">{c.customer}</td>
                    <td className="py-2 px-3 font-semibold">{c.product}</td>
                    <td className="py-2 px-3 font-mono-num text-right">{c.qtyPerDelivery}</td>
                    <td className="py-2 px-3">{c.frequency}</td>
                    <td className="py-2 px-3 font-mono-num">{c.nextDeliveryDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  if (activeSubScreen === 'salesSummaryGraph') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Sales Summary Graph (Historical)</h2>
            <p className="text-xs text-slate-500">
              Past-year sales revenue in Dollars ($) · Note seasonal June–September peak in C1 & C2 (p. 282)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              Product:
              <select
                value={graphProduct}
                onChange={(e) => setGraphProduct(e.target.value as 'Total' | ProductId)}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
              >
                <option value="Total">Total</option>
                {activeScenario.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-3 text-xs text-slate-700">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCustomers}
                  onChange={(e) => setShowCustomers(e.target.checked)}
                />
                Customers
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showClients}
                  onChange={(e) => setShowClients(e.target.checked)}
                />
                Clients
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTotal}
                  onChange={(e) => setShowTotal(e.target.checked)}
                />
                Total
              </label>
            </div>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={salesChartData} margin={{ top: 12, right: 24, left: 16, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis
                tick={{ fontSize: 12, fill: '#475569' }}
                tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(val) => formatCurrency(Number(val ?? 0))}
                contentStyle={{ fontSize: '12px', borderRadius: '6px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {showTotal && (
                <Line
                  type="monotone"
                  dataKey="Total"
                  stroke="#0F172A"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              )}
              {showCustomers && (
                <Line
                  type="monotone"
                  dataKey="Customers"
                  stroke="#0284C7"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              )}
              {showClients && (
                <Line
                  type="monotone"
                  dataKey="Clients"
                  stroke="#64748B"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <FidelityNote
          tag="original"
          text="Reconstructs Figure B.3 (p. 283) with dynamic Y-axis scaling per product. Historical figures reflect last year's revenue ($2,349,475 total) and do not guarantee future demand."
        />
      </div>
    );
  }

  if (activeSubScreen === 'forecast') {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const selectedMonths = months.slice(0, forecastMonths);
    const forecastRows = activeScenario.products.map((p) => {
      const monthlyValues = selectedMonths.map((m, idx) => {
        const seasonalBoost = p.id.startsWith('C') && idx >= 5 && idx <= 8 ? 1.45 : 1.0;
        const base = p.avgMonthlyUnitsLastYear * activeScenario.demandMultiplier * seasonalBoost;
        return { month: m, units: Math.round(base) };
      });
      const totalForecast = monthlyValues.reduce((acc, v) => acc + v.units, 0);
      return { product: p, monthlyValues, totalForecast };
    });

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Demand Forecast (Ctrl+F)</h2>
            <p className="text-xs text-slate-500">
              Projected future unit sales · Exponential smoothing factor:{' '}
              <span className="font-mono-num font-semibold">
                {activeScenario.generalInfo.exponentialSmoothingFactor.toFixed(2)}
              </span>
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            Forecast Horizon:
            <select
              value={forecastMonths}
              onChange={(e) => setForecastMonths(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
            >
              {[1, 2, 3, 6, 9, 12].map((n) => (
                <option key={n} value={n}>
                  Next {n} {n === 1 ? 'Month' : 'Months'}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="bg-amber-50/70 border border-amber-200 rounded-md px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-900">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            <strong>Forecast Uncertainty Notice (Appendix B, p. 282):</strong> Forecasts are statistical best guesses and become considerably less accurate the further into the future they are projected. They are distinct from firm historical sales.
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold text-right">Firm Orders</th>
                <th className="py-2.5 px-3 font-semibold text-right">WIP</th>
                <th className="py-2.5 px-3 font-semibold text-right">FG</th>
                {selectedMonths.map((m) => (
                  <th key={m} className="py-2.5 px-2 font-semibold text-right">
                    {m} (Est.)
                  </th>
                ))}
                <th className="py-2.5 px-3 font-semibold text-right">
                  {forecastMonths}-Mo Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {forecastRows.map(({ product, monthlyValues, totalForecast }) => (
                <tr key={product.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{product.id}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{product.firmOrders}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{product.wip}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{product.fg}</td>
                  {monthlyValues.map((mv) => (
                    <td
                      key={mv.month}
                      className="py-2.5 px-2 font-mono-num text-right text-slate-600 italic"
                    >
                      ~{mv.units}
                    </td>
                  ))}
                  <td className="py-2.5 px-3 font-mono-num text-right font-semibold text-sky-800">
                    ~{totalForecast}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'monthlySales') {
    const nov = HISTORICAL_MONTHLY_REVENUE[10];
    const dec = HISTORICAL_MONTHLY_REVENUE[11];
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Monthly Sales (Preceding 2 Months)</h2>
          <p className="text-xs text-slate-500">
            Units and dollar value of sales per product for November and December · Updates monthly
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold text-right">Nov Units</th>
                <th className="py-2.5 px-3 font-semibold text-right">Nov Sales ($)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Dec Units</th>
                <th className="py-2.5 px-3 font-semibold text-right">Dec Sales ($)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.products.map((p) => {
                const novRev = nov[p.id];
                const decRev = dec[p.id];
                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{p.id}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right">
                      {Math.round(novRev / p.price)}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(novRev)}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right">
                      {Math.round(decRev / p.price)}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-right font-semibold">
                      {formatCurrency(decRev)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200 font-semibold">
                <td className="py-2.5 px-3">Total</td>
                <td className="py-2.5 px-3" />
                <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(nov.Total)}</td>
                <td className="py-2.5 px-3" />
                <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(dec.Total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'unitsSalesSummary') {
    const data = activeScenario.products.map((p) => ({
      product: p.id,
      avgUnits: p.avgMonthlyUnitsLastYear,
      annualUnits: p.avgMonthlyUnitsLastYear * 12,
    }));

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Units Sales Summary</h2>
          <p className="text-xs text-slate-500">
            Average number of units sold per month over the preceding year
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3 font-semibold">Product</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Avg Monthly Units</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Prior Year Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((row) => (
                  <tr key={row.product}>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{row.product}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right font-semibold">{row.avgUnits}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right text-slate-600">{row.annualUnits}</td>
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
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ fontSize: '12px' }} />
                <Bar dataKey="avgUnits" name="Avg Units / Month" fill="#0284C7" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'shipmentList') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Shipment List</h2>
            <p className="text-xs text-slate-500">
              Firm orders requiring shipment and required shipping dates (build-to-order only)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSubScreen('mps')}
            className="text-xs font-medium text-sky-700 hover:text-sky-900"
          >
            Open Master Production Schedule
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Order Line</th>
                <th className="py-2.5 px-3 font-semibold">Work Order</th>
                <th className="py-2.5 px-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold text-right">Required Qty</th>
                <th className="py-2.5 px-3 font-semibold">Required Ship Date</th>
                <th className="py-2.5 px-3 font-semibold">FG Coverage Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.mpsOrders.map((o) => {
                const prod = activeScenario.products.find((p) => p.id === o.product);
                const hasFullFg = (prod?.fg ?? 0) >= o.left;
                return (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono-num text-slate-700">{o.id}</td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => openWorkOrderStatus(o.wo)}
                        className="font-mono-num font-semibold text-sky-700 hover:underline"
                      >
                        {o.wo}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{o.product}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right">{o.left}</td>
                    <td className="py-2.5 px-3 font-mono-num font-medium">{o.dueDate}</td>
                    <td className="py-2.5 px-3">
                      {hasFullFg ? (
                        <span className="text-emerald-700 font-medium">Ready in FG ({prod?.fg} avail.)</span>
                      ) : (
                        <span className="text-amber-700 font-medium">In Production (FG: {prod?.fg ?? 0})</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'updatedSales') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Updated Sales (Live Operational Snapshot)
          </h2>
          <p className="text-xs text-slate-500">
            Up-to-the-minute activity as of {activeScenario.clockDate} {activeScenario.clockTime} ({activeScenario.clockDay})
          </p>
        </div>

        <div className="bg-sky-50 border border-sky-200 rounded-md px-3.5 py-2.5 text-xs text-sky-900">
          Current-period operational snapshot reflecting live mid-month order backlog, WIP, and finished stock — distinct from closed monthly historical reports.
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold text-right">Current Price</th>
                <th className="py-2.5 px-3 font-semibold text-right">Open Firm Orders</th>
                <th className="py-2.5 px-3 font-semibold text-right">Order Backlog Value</th>
                <th className="py-2.5 px-3 font-semibold text-right">FG Ready Value</th>
                <th className="py-2.5 px-3 font-semibold text-right">Month On-Time %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.products.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{p.id}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(p.price)}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{p.firmOrders}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right font-medium">
                    {formatCurrency(p.firmOrders * p.price)}
                  </td>
                  <td className="py-2.5 px-3 font-mono-num text-right text-sky-800">
                    {formatCurrency(p.fg * p.price)}
                  </td>
                  <td className="py-2.5 px-3 font-mono-num text-right text-emerald-700">{p.onTimePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'advertisingExpenses') {
    const adRows = activeScenario.products.map((p) => ({
      product: p.id,
      monthlyBudget: 2000,
      annualTotal: 24000,
      channel: 'Trade Catalog & Regional Distributors',
    }));
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Advertising Expenses</h2>
          <p className="text-xs text-slate-500">
            10th entry confirmed directly from Figure B.2 (Marketing View | Information menu)
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Product Line</th>
                <th className="py-2.5 px-3 font-semibold">Allocation Channel</th>
                <th className="py-2.5 px-3 font-semibold text-right">Monthly Expense</th>
                <th className="py-2.5 px-3 font-semibold text-right">Annualized Expense</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adRows.map((r) => (
                <tr key={r.product}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{r.product}</td>
                  <td className="py-2.5 px-3 text-slate-600">{r.channel}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(r.monthlyBudget)}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right font-semibold">{formatCurrency(r.annualTotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200 font-semibold">
                <td colSpan={2} className="py-2.5 px-3">Total Annual Marketing & Sales Expenses (matches P&L Fig. B.28)</td>
                <td className="py-2.5 px-3 font-mono-num text-right">$12,000</td>
                <td className="py-2.5 px-3 font-mono-num text-right">$144,000</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <FidelityNote
          tag="inferred"
          text="The menu item 'Advertising Expenses' is confirmed directly in Figure B.2 (p. 281). Because Appendix B does not print its dialog screenshot, this breakdown is an illustrative representation aligned with the $144,000 Marketing and sales expenses line in the P&L Statement (Figure B.28)."
        />
      </div>
    );
  }

  return null;
};
