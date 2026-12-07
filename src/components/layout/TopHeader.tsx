import React, { useState } from 'react';
import { Menu, Play, Pause, X } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { AppMode } from '../../types/micss';

const PRIMARY_NAV: { id: AppMode; label: string; isOriginal: boolean }[] = [
  { id: 'marketing', label: 'Marketing', isOriginal: true },
  { id: 'production', label: 'Production', isOriginal: true },
  { id: 'purchasing', label: 'Purchasing', isOriginal: true },
  { id: 'finance', label: 'Finance', isOriginal: true },
  { id: 'simulation', label: 'Workspace', isOriginal: false },
];

export const TopHeader: React.FC = () => {
  const {
    activeMode,
    setActiveMode,
    simStatus,
    runSimulation,
    pauseSimulation,
  } = useMicss();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isModernMode =
    activeMode === 'simulation' ||
    activeMode === 'scenarios' ||
    activeMode === 'policies' ||
    activeMode === 'analytics';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveMode('marketing')}
          className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors"
        >
          MICSS
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary functional views" className="hidden md:flex items-center gap-6">
          {PRIMARY_NAV.map((item) => {
            const isActive = item.isOriginal
              ? activeMode === item.id
              : isModernMode;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveMode(item.id)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-sky-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {simStatus === 'Running' ? (
            <button
              type="button"
              onClick={pauseSimulation}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-amber-600 rounded-md hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Pause className="w-3.5 h-3.5" />
              Pause Simulation
            </button>
          ) : (
            <button
              type="button"
              onClick={runSimulation}
              disabled={simStatus === 'Ended'}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              {simStatus === 'Ended' ? 'Session Ended' : 'Run Simulation'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-md"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile view navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1"
        >
          {PRIMARY_NAV.map((item) => {
            const isActive = item.isOriginal ? activeMode === item.id : isModernMode;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveMode(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-md ${
                  isActive
                    ? 'bg-sky-50 text-sky-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
