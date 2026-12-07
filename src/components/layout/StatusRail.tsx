import React from 'react';
import { useMicss } from '../../state/MicssContext';
import { formatCurrency } from '../../utils/calculations';

export const StatusRail: React.FC = () => {
  const { activeScenario, simStatus } = useMicss();

  const statusTextColor =
    simStatus === 'Running'
      ? 'text-emerald-700'
      : simStatus === 'Ended'
      ? 'text-red-700'
      : 'text-slate-700';

  const cashIsNegative = activeScenario.cash < 0;

  return (
    <>
      {/* Mobile / Tablet Compact Strip (scrolls cleanly, non-sticky to respect 15% mobile sticky cap) */}
      <aside
        aria-label="Global simulation status summary"
        className="lg:hidden bg-white border border-slate-200 rounded-lg p-3 grid grid-cols-2 sm:grid-cols-3 gap-3"
      >
        <div>
          <div className="text-[11px] font-medium text-slate-500">Clock</div>
          <div className="text-xs font-mono-num font-semibold text-slate-900">
            {activeScenario.clockDate} · {activeScenario.clockTime}
          </div>
          <div className="text-[11px] text-slate-500">{activeScenario.clockDay}</div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">Reputation</div>
          <div className="text-sm font-mono-num font-semibold text-slate-900">
            {activeScenario.reputation}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">Cash</div>
          <div
            className={`text-sm font-mono-num font-semibold ${
              cashIsNegative ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {formatCurrency(activeScenario.cash)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">Status</div>
          <div className={`text-xs font-semibold ${statusTextColor}`}>{simStatus}</div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">Session End</div>
          <div className="text-xs font-mono-num font-medium text-slate-800">
            {activeScenario.sessionEndDate}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">Profit</div>
          <div className="text-xs font-mono-num font-semibold text-slate-900">
            {formatCurrency(activeScenario.profitYtd)}
          </div>
        </div>
      </aside>

      {/* Desktop Persistent Vertical Status Rail (6 MICSS indicators) */}
      <aside
        aria-label="Global simulation status rail"
        className="hidden lg:flex lg:flex-col w-52 shrink-0 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200 self-start sticky top-20"
      >
        <div className="px-4 py-3 bg-slate-50/80 rounded-t-lg">
          <div className="text-xs font-semibold text-slate-800">Simulation Status</div>
          <div className="text-[11px] text-slate-500 mt-0.5 truncate">{activeScenario.fileTag}</div>
        </div>

        <div className="px-4 py-3" title="Current simulation date, hour, and day of week">
          <div className="text-xs font-medium text-slate-500">Clock</div>
          <div className="text-sm font-mono-num font-semibold text-slate-900 mt-1">
            {activeScenario.clockDate}
          </div>
          <div className="text-xs font-mono-num text-slate-700 mt-0.5">
            {activeScenario.clockTime} · {activeScenario.clockDay}
          </div>
        </div>

        <div className="px-4 py-3" title="Rolling 6-month on-time delivery record across all products">
          <div className="text-xs font-medium text-slate-500">Reputation</div>
          <div className="text-lg font-mono-num font-semibold text-slate-900 mt-0.5">
            {activeScenario.reputation}
          </div>
          <div className="text-[11px] text-slate-500">6-mo rolling record</div>
        </div>

        <div className="px-4 py-3" title="Cash on hand; negative values draw from $1,000,000 bank credit line">
          <div className="text-xs font-medium text-slate-500">Cash</div>
          <div
            className={`text-base font-mono-num font-semibold mt-0.5 ${
              cashIsNegative ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {formatCurrency(activeScenario.cash)}
          </div>
          <div className="text-[11px] text-slate-500">
            {cashIsNegative ? 'Credit line drawn' : 'Positive bank balance'}
          </div>
        </div>

        <div className="px-4 py-3" title="Simulation runtime state: Running, Pause, or Ended">
          <div className="text-xs font-medium text-slate-500">Status</div>
          <div className={`text-sm font-semibold mt-0.5 ${statusTextColor}`}>
            {simStatus}
          </div>
        </div>

        <div className="px-4 py-3" title="Date on which the current simulation scenario terminates">
          <div className="text-xs font-medium text-slate-500">Session End</div>
          <div className="text-sm font-mono-num font-medium text-slate-900 mt-0.5">
            {activeScenario.sessionEndDate}
          </div>
        </div>

        <div className="px-4 py-3" title="Current profit status for the year as of start of current month">
          <div className="text-xs font-medium text-slate-500">Profit</div>
          <div
            className={`text-sm font-mono-num font-semibold mt-0.5 ${
              activeScenario.profitYtd < 0 ? 'text-red-700' : 'text-slate-900'
            }`}
          >
            {formatCurrency(activeScenario.profitYtd)}
          </div>
          <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
            ({activeScenario.clockDate})
          </div>
        </div>
      </aside>
    </>
  );
};
