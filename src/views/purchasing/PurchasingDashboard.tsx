import React from 'react';
import { AlertTriangle, Plus, SlidersHorizontal, Truck } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';

export const PurchasingDashboard: React.FC = () => {
  const {
    activeScenario,
    setActiveModal,
    setActiveSubScreen,
  } = useMicss();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">Materials — Raw Material Inventory</h2>
          <p className="text-xs text-slate-500">
            Three raw materials (W1, W2, W3) · Stock on hand, units on order, and replenishment thresholds
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'manualOrder' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800"
          >
            <Plus className="w-3.5 h-3.5" />
            Order Material
          </button>
          <button
            type="button"
            onClick={() => setActiveSubScreen('suppliers')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
          >
            <Truck className="w-3.5 h-3.5 text-slate-500" />
            Suppliers
          </button>
          <button
            type="button"
            onClick={() => setActiveSubScreen('materialParameters')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            Material Parameters
          </button>
        </div>
      </div>

      {/* Three Material Cards (Figure B.21, p. 300) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {activeScenario.materials.map((mat) => {
          const isRedLine = mat.stock <= mat.redLineLevel;
          const isBelowReorder = mat.stock < mat.orderLevel;
          const stockPct = Math.min(100, Math.round((mat.stock / Math.max(1, mat.maxLevel)) * 100));
          const reorderPct = Math.min(100, Math.round((mat.orderLevel / Math.max(1, mat.maxLevel)) * 100));

          const defaultSupplier = activeScenario.suppliers.find((s) => s.isDefaultFor[mat.id]);

          return (
            <article
              key={mat.id}
              className={`bg-white border rounded-lg overflow-hidden ${
                isRedLine
                  ? 'border-red-400'
                  : isBelowReorder
                  ? 'border-amber-300'
                  : 'border-slate-200'
              }`}
            >
              {/* Top band: Name & On Order */}
              <div className="px-4 py-3 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold font-display text-slate-900">{mat.id}</h3>
                  <div className="text-xs text-slate-500">
                    Primary: {defaultSupplier?.name ?? 'Abc'} (${defaultSupplier?.prices[mat.id] ?? mat.unitCostReference}/u)
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-medium text-slate-500">On Order</div>
                  <div className="text-base font-mono-num font-semibold text-sky-800">
                    {mat.onOrder.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Stock Block */}
              <div className="p-4 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-slate-500">Stock</span>
                  <span
                    className={`text-2xl font-mono-num font-bold ${
                      isRedLine
                        ? 'text-red-700'
                        : isBelowReorder
                        ? 'text-amber-700'
                        : 'text-slate-900'
                    }`}
                  >
                    {mat.stock.toLocaleString()}
                  </span>
                </div>

                {/* Threshold Meter */}
                <div className="space-y-1.5">
                  <div className="relative h-3 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        isRedLine
                          ? 'bg-red-600'
                          : isBelowReorder
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                      }`}
                      style={{ width: `${stockPct}%` }}
                    />
                    <div
                      title={`Reorder Point: ${mat.orderLevel}`}
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-800"
                      style={{ left: `${reorderPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-mono-num text-slate-500">
                    <span>Red Line: {mat.redLineLevel}</span>
                    <span>Order Level: {mat.orderLevel}</span>
                    <span>Max: {mat.maxLevel}</span>
                  </div>
                </div>

                {/* Explicit Text Status */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  {isRedLine ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Critical: Below Red Line
                    </span>
                  ) : isBelowReorder ? (
                    <span className="font-semibold text-amber-700">
                      Below Reorder Point ({mat.onOrder > 0 ? 'Replenishment On Order' : 'Order Needed'})
                    </span>
                  ) : (
                    <span className="font-medium text-emerald-700">Healthy Stock Level</span>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveModal({ type: 'manualOrder', defaultMaterial: mat.id })}
                    className="text-sky-700 hover:text-sky-900 font-medium"
                  >
                    Order
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Open Vendor Orders Quick Preview */}
      <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-800">
            Active Open Orders from Vendors ({activeScenario.openVendorOrders.length})
          </h3>
          <button
            type="button"
            onClick={() => setActiveSubScreen('openOrdersFromVendors')}
            className="text-xs font-medium text-sky-700 hover:text-sky-900"
          >
            View All Open Orders
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2 px-3 font-semibold">PO #</th>
                <th className="py-2 px-3 font-semibold">Material</th>
                <th className="py-2 px-3 font-semibold">Supplier</th>
                <th className="py-2 px-3 font-semibold text-right">Quantity</th>
                <th className="py-2 px-3 font-semibold">Expected Delivery</th>
                <th className="py-2 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeScenario.openVendorOrders.map((po) => (
                <tr key={po.id}>
                  <td className="py-2 px-3 font-mono-num font-semibold text-slate-900">{po.id}</td>
                  <td className="py-2 px-3 font-semibold">{po.material}</td>
                  <td className="py-2 px-3">{po.supplier}</td>
                  <td className="py-2 px-3 font-mono-num text-right">{po.qty.toLocaleString()}</td>
                  <td className="py-2 px-3 font-mono-num">{po.expectedDate}</td>
                  <td className="py-2 px-3">
                    <span
                      className={`font-medium ${
                        po.status === 'Delayed' ? 'text-red-700' : 'text-sky-800'
                      }`}
                    >
                      {po.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
