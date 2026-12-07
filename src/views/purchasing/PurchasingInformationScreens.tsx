import React from 'react';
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
import { AlertTriangle } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { MATERIAL_CONSUMPTION_HISTORY } from '../../data/adv200Baseline';
import { formatCurrency } from '../../utils/calculations';
import { FidelityNote } from '../../components/common/FidelityNote';

export const PurchasingInformationScreens: React.FC = () => {
  const { activeSubScreen, activeScenario, setActiveModal } = useMicss();

  if (activeSubScreen === 'materialInfo') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Material Information</h2>
          <p className="text-xs text-slate-500">Inventory position, threshold policies, and standard unit valuation</p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Material</th>
                <th className="py-2.5 px-3 font-semibold text-right">Stock</th>
                <th className="py-2.5 px-3 font-semibold text-right">On Order</th>
                <th className="py-2.5 px-3 font-semibold text-right">Order Level</th>
                <th className="py-2.5 px-3 font-semibold text-right">Max Level</th>
                <th className="py-2.5 px-3 font-semibold text-right">Red Line Level</th>
                <th className="py-2.5 px-3 font-semibold text-right">Inventory Value (Abc Cost)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.materials.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{m.id}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right font-semibold">{m.stock.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right text-sky-800">{m.onOrder.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{m.orderLevel.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{m.maxLevel.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right text-red-700">{m.redLineLevel}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{formatCurrency(m.stock * m.unitCostReference)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'consumedUnitsGraph') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Consumed Units Graph</h2>
          <p className="text-xs text-slate-500">Monthly consumption trend for raw materials W1, W2, and W3</p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MATERIAL_CONSUMPTION_HISTORY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line type="monotone" dataKey="W1" stroke="#0F172A" strokeWidth={2.5} />
              <Line type="monotone" dataKey="W2" stroke="#0284C7" strokeWidth={2.5} />
              <Line type="monotone" dataKey="W3" stroke="#16A34A" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'suppliersAvgLeadTime') {
    const chartData = activeScenario.suppliers.map((s) => ({
      name: `${s.id}. ${s.name}`,
      'Quoted QLT (Days)': s.qltDays,
      'Actual Avg (Days)': s.avgActualLeadTimeDays,
    }));

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Suppliers Average Lead Time (Last Month)</h2>
          <p className="text-xs text-slate-500">Observed supplier delivery performance vs. quoted lead times (Figure B.23, p. 302)</p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-md px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            <strong>Murphy Warning (p. 303):</strong> Supplier 1 (Abc) quotes 44 days but averaged 48.05 days. In MICSS, raw material deliveries may slip up to 26 working days beyond quoted lead time. Supplier 2 (Fast) shows 0.00 because no historical orders have been placed with Fast yet.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">Supplier</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Quoted QLT (Days)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Average Lead Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeScenario.suppliers.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 px-3 font-mono-num">{s.id}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{s.name}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right">{s.qltDays}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right font-semibold">
                      {s.avgActualLeadTimeDays.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="h-56 w-full border border-slate-200 rounded-md p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis unit="d" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Quoted QLT (Days)" fill="#64748B" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Actual Avg (Days)" fill="#0F172A" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'purchasingForecast') {
    const forecastRows = activeScenario.materials.map((m) => {
      const avgMonthlyUse = Math.round(
        (MATERIAL_CONSUMPTION_HISTORY.reduce((sum, r) => sum + r[m.id], 0) /
          MATERIAL_CONSUMPTION_HISTORY.length) *
          activeScenario.demandMultiplier
      );
      const twoMonthProjected = avgMonthlyUse * 2;
      const netProjected = m.stock + m.onOrder - twoMonthProjected;
      return { m, avgMonthlyUse, twoMonthProjected, netProjected };
    });

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Purchasing Forecast (Ctrl+F)</h2>
          <p className="text-xs text-slate-500">Projected raw material requirements based on demand forecast and current stock + on-order</p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Material</th>
                <th className="py-2.5 px-3 font-semibold text-right">Current Stock</th>
                <th className="py-2.5 px-3 font-semibold text-right">On Order</th>
                <th className="py-2.5 px-3 font-semibold text-right">Est. Monthly Use</th>
                <th className="py-2.5 px-3 font-semibold text-right">Est. 2-Mo Need</th>
                <th className="py-2.5 px-3 font-semibold text-right">Projected Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {forecastRows.map(({ m, avgMonthlyUse, twoMonthProjected, netProjected }) => (
                <tr key={m.id}>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{m.id}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{m.stock.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right text-sky-800">{m.onOrder.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right italic">~{avgMonthlyUse}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right italic">~{twoMonthProjected}</td>
                  <td className={`py-2.5 px-3 font-mono-num text-right font-semibold ${netProjected < m.orderLevel ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {netProjected.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'consumptionSummary') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Consumption Summary</h2>
          <p className="text-xs text-slate-500">Raw material units consumed across W1, W2, and W3 over recent 6 months</p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Month</th>
                <th className="py-2.5 px-3 font-semibold text-right">W1 (Units)</th>
                <th className="py-2.5 px-3 font-semibold text-right">W2 (Units)</th>
                <th className="py-2.5 px-3 font-semibold text-right">W3 (Units)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Total Units</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MATERIAL_CONSUMPTION_HISTORY.map((r) => (
                <tr key={r.month}>
                  <td className="py-2 px-3 font-semibold text-slate-900">{r.month}</td>
                  <td className="py-2 px-3 font-mono-num text-right">{r.W1}</td>
                  <td className="py-2 px-3 font-mono-num text-right">{r.W2}</td>
                  <td className="py-2 px-3 font-mono-num text-right">{r.W3}</td>
                  <td className="py-2 px-3 font-mono-num text-right font-semibold">{r.W1 + r.W2 + r.W3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubScreen === 'measurementsSummary') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">Measurements Summary</h2>
          <p className="text-xs text-slate-500">
            Purchasing performance measurements summary (screen title preserved from Figure B.22, p. 301)
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Material</th>
                <th className="py-2.5 px-3 font-semibold text-right">Average Inventory (Units)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Stockout Events</th>
                <th className="py-2.5 px-3 font-semibold text-right">Avg Days of Supply</th>
                <th className="py-2.5 px-3 font-semibold text-right">Annual Material Spend Ref.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.materials.map((m) => {
                const avgDailyUse = m.id === 'W1' ? 15 : 22;
                const daysSupply = Math.round(m.stock / avgDailyUse);
                return (
                  <tr key={m.id}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{m.id}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right">{m.stock.toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right">{m.stock <= m.redLineLevel ? 1 : 0}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right">{daysSupply} days</td>
                    <td className="py-2.5 px-3 font-mono-num text-right">
                      {formatCurrency(avgDailyUse * 250 * m.unitCostReference)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <FidelityNote
          tag="inferred"
          text="'Measurements summary' is documented as a menu entry in Figure B.22 (p. 300–301); its specific sub-columns are illustrative procurement KPIs consistent with Appendix B."
        />
      </div>
    );
  }

  if (activeSubScreen === 'openOrdersFromVendors') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Open Orders from Vendors</h2>
            <p className="text-xs text-slate-500">Outstanding purchase orders pending vendor delivery</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'manualOrder' })}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            New Manual Order
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Order ID</th>
                <th className="py-2.5 px-3 font-semibold">Supplier</th>
                <th className="py-2.5 px-3 font-semibold">Material</th>
                <th className="py-2.5 px-3 font-semibold text-right">Quantity</th>
                <th className="py-2.5 px-3 font-semibold">Order Date</th>
                <th className="py-2.5 px-3 font-semibold">Expected Delivery</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.openVendorOrders.map((po) => (
                <tr key={po.id}>
                  <td className="py-2.5 px-3 font-mono-num font-semibold text-slate-900">{po.id}</td>
                  <td className="py-2.5 px-3">{po.supplier}</td>
                  <td className="py-2.5 px-3 font-semibold">{po.material}</td>
                  <td className="py-2.5 px-3 font-mono-num text-right">{po.qty.toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-mono-num">{po.orderDate}</td>
                  <td className="py-2.5 px-3 font-mono-num">{po.expectedDate}</td>
                  <td className="py-2.5 px-3">
                    <span className={po.status === 'Delayed' ? 'text-red-700 font-semibold' : 'text-sky-800 font-medium'}>
                      {po.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return null;
};
