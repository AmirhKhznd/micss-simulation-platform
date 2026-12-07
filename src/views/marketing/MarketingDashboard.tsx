import React from 'react';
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
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { formatCurrency } from '../../utils/calculations';

export const MarketingDashboard: React.FC = () => {
  const {
    activeScenario,
    marketingViewGraph,
    orderRedFlags,
    setActiveSubScreen,
    setSelectedProductId,
  } = useMicss();

  const chartData = activeScenario.products.map((p) => ({
    name: p.id,
    'Firm Orders': p.firmOrders,
    FG: p.fg,
    WIP: p.wip,
  }));

  return (
    <div className="space-y-5">
      {marketingViewGraph && (
        <section
          aria-label="Marketing unit overview chart"
          className="bg-white border border-slate-200 rounded-lg p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Orders, Finished Goods & WIP Comparison (Units)
              </h2>
              <p className="text-xs text-slate-500">
                Toggled by Status Band "View graph" control
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSubScreen('salesSummaryGraph')}
              className="text-xs font-medium text-sky-700 hover:text-sky-900 inline-flex items-center gap-1"
            >
              Open Sales Summary Graph <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '6px',
                    borderColor: '#CBD5E1',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Firm Orders" fill="#0F172A" radius={[3, 3, 0, 0]} />
                <Bar dataKey="FG" fill="#0284C7" radius={[3, 3, 0, 0]} />
                <Bar dataKey="WIP" fill="#64748B" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Six Original Product Cards (A1–C2) with 6-block structure from Figure B.1 */}
      <section aria-label="Products A1 through C2">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Products</h2>
            <p className="text-xs text-slate-500">
              Six ADV200 product lines · WIP, current-month On Time %, 6-month Reputation, Firm Orders, and Finished Goods (FG)
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setActiveSubScreen('productParameters')}
              className="text-sky-700 hover:text-sky-900 font-medium"
            >
              Edit Product Parameters
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => setActiveSubScreen('shipmentList')}
              className="text-sky-700 hover:text-sky-900 font-medium"
            >
              View Shipment List
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {activeScenario.products.map((product) => {
            const isRedLine = orderRedFlags.includes(product.id);
            const netCoverage = product.fg - product.firmOrders;
            const afterWipBalance = product.fg + product.wip - product.firmOrders;

            return (
              <article
                key={product.id}
                className={`bg-white border rounded-lg overflow-hidden transition-colors ${
                  isRedLine ? 'border-red-400' : 'border-slate-200'
                }`}
              >
                {/* Row 1: Product Identifier & WIP */}
                <div className="px-4 py-3 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-lg font-bold font-display ${
                        isRedLine ? 'text-red-700' : 'text-slate-900'
                      }`}
                    >
                      {product.id}
                    </span>
                    {isRedLine && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Red Line
                      </span>
                    )}
                    <span className="text-xs text-slate-500">
                      QLT {product.qlt}d · {formatCurrency(product.price)}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-medium text-slate-500">WIP</div>
                    <div className="text-base font-mono-num font-semibold text-slate-900">
                      {product.wip}
                    </div>
                  </div>
                </div>

                {/* Row 2: On Time & Reputation */}
                <div className="grid grid-cols-2 divide-x divide-slate-200 border-b border-slate-200">
                  <div className="px-4 py-3">
                    <div className="text-[11px] font-medium text-slate-500">On Time</div>
                    <div
                      className={`text-base font-mono-num font-semibold mt-0.5 ${
                        product.onTimePct < 95 ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {product.onTimePct}%
                    </div>
                  </div>
                  <div className="px-4 py-3">
                    <div className="text-[11px] font-medium text-slate-500">Reputation</div>
                    <div className="text-base font-mono-num font-semibold text-slate-900 mt-0.5">
                      {product.reputation}
                    </div>
                  </div>
                </div>

                {/* Row 3: Firm Orders & FG */}
                <div className="grid grid-cols-2 divide-x divide-slate-200 border-b border-slate-200">
                  <div className="px-4 py-3">
                    <div className="text-[11px] font-medium text-slate-500">Firm Orders</div>
                    <div className="text-lg font-mono-num font-bold text-slate-900 mt-0.5">
                      {product.firmOrders}
                    </div>
                  </div>
                  <div className="px-4 py-3">
                    <div className="text-[11px] font-medium text-slate-500">FG (Finished Goods)</div>
                    <div className="text-lg font-mono-num font-bold text-sky-800 mt-0.5">
                      {product.fg}
                    </div>
                  </div>
                </div>

                {/* Coverage Summary & Drilldown */}
                <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs bg-white">
                  <span className="text-slate-600 font-mono-num">
                    {netCoverage >= 0
                      ? `FG surplus +${netCoverage} units`
                      : `Need ${Math.abs(netCoverage)} from WIP (net ${afterWipBalance >= 0 ? `+${afterWipBalance}` : afterWipBalance})`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(product.id);
                      setActiveSubScreen('productInfo');
                    }}
                    className="text-xs font-medium text-sky-700 hover:text-sky-900 shrink-0"
                  >
                    Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
