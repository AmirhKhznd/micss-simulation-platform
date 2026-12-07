import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { parseUsDate } from '../../utils/calculations';
import { FidelityNote } from '../../components/common/FidelityNote';

type SortKey = 'time' | 'wo' | 'product' | 'dueDate';

export const MasterProductionScheduleView: React.FC = () => {
  const {
    activeScenario,
    openWorkOrderStatus,
    releaseManualMpsOrder,
  } = useMicss();

  const [sortBy, setSortBy] = useState<SortKey>('time');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    activeScenario.mpsOrders[0]?.id ?? ''
  );
  const [searchQuery, setSearchQuery] = useState('');

  const sortedOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = activeScenario.mpsOrders.filter((o) => {
      if (!q) return true;
      return (
        o.wo.toLowerCase().includes(q) ||
        o.product.toLowerCase().includes(q) ||
        o.dueDate.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'wo') return a.wo.localeCompare(b.wo);
      if (sortBy === 'product') return a.product.localeCompare(b.product);
      if (sortBy === 'dueDate') return parseUsDate(a.dueDate) - parseUsDate(b.dueDate);
      return parseUsDate(a.receivedDate) - parseUsDate(b.receivedDate);
    });
  }, [activeScenario.mpsOrders, sortBy, searchQuery]);

  const selectedOrder =
    sortedOrders.find((o) => o.id === selectedOrderId) ?? sortedOrders[0] ?? null;

  const isManualRelease =
    activeScenario.productionPolicies.materialReleaseMode === 'Manual release';

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Master Production Schedule</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            All known customer orders scheduled for shop-floor execution · Release policy:{' '}
            <span className="font-semibold text-slate-700">
              {activeScenario.productionPolicies.materialReleaseMode}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter WO or product..."
              aria-label="Filter Master Production Schedule"
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-md focus:border-sky-600 focus:outline-none w-44"
            />
          </div>

          <button
            type="button"
            disabled={!selectedOrder}
            onClick={() => {
              if (selectedOrder) openWorkOrderStatus(selectedOrder.wo);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            Show WO {selectedOrder ? `(${selectedOrder.wo})` : ''}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Original MICSS Sort By Controls (Figure B.11) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <fieldset className="flex flex-wrap items-center gap-4 text-xs">
          <legend className="sr-only">Sort By</legend>
          <span className="font-semibold text-slate-700">Sort By:</span>
          {(
            [
              { id: 'time', label: 'Time (Received)' },
              { id: 'wo', label: 'WO' },
              { id: 'product', label: 'Product' },
              { id: 'dueDate', label: 'Due Date' },
            ] as { id: SortKey; label: string }[]
          ).map((opt) => (
            <label key={opt.id} className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
              <input
                type="radio"
                name="mps-sort-by"
                checked={sortBy === opt.id}
                onChange={() => setSortBy(opt.id)}
                className="text-sky-700 focus:ring-sky-600"
              />
              {opt.label}
            </label>
          ))}
        </fieldset>

        <span className="text-xs text-slate-500 font-mono-num">
          {sortedOrders.length} schedule lines
        </span>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-md">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <th className="py-2.5 px-3 font-semibold">Prod.</th>
              <th className="py-2.5 px-3 font-semibold text-right">Qty.</th>
              <th className="py-2.5 px-3 font-semibold text-right">Left</th>
              <th className="py-2.5 px-3 font-semibold">Received</th>
              <th className="py-2.5 px-3 font-semibold">Due Date</th>
              <th className="py-2.5 px-3 font-semibold">WO</th>
              <th className="py-2.5 px-3 font-semibold">Release Status</th>
              <th className="py-2.5 px-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedOrders.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  No work order lines match your filter.
                </td>
              </tr>
            ) : (
              sortedOrders.map((row) => {
                const isSelected = selectedOrder?.id === row.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedOrderId(row.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{row.product}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right text-slate-800">{row.qty}</td>
                    <td className="py-2.5 px-3 font-mono-num text-right text-slate-800">{row.left}</td>
                    <td className="py-2.5 px-3 font-mono-num text-slate-600">{row.receivedDate}</td>
                    <td className="py-2.5 px-3 font-mono-num text-slate-900 font-medium">{row.dueDate}</td>
                    <td className="py-2.5 px-3 font-mono-num font-semibold text-sky-800">{row.wo}</td>
                    <td className="py-2.5 px-3">
                      {row.released ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Released
                        </span>
                      ) : (
                        <span className="text-amber-700 font-medium">Pending Release</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right space-x-2">
                      {isManualRelease && !row.released && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            releaseManualMpsOrder(row.id);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-amber-600 rounded hover:bg-amber-700"
                        >
                          Release Material
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openWorkOrderStatus(row.wo);
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium text-sky-700 hover:text-sky-900 hover:bg-sky-100 rounded"
                      >
                        Show WO
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <FidelityNote
        tag="original"
        text="Identical Master Production Schedule shared between Marketing | Information and Production | Information (Figure B.11, p. 291). Selecting a work order and clicking Show WO opens its logical WIP flow diagram."
      />
    </div>
  );
};
