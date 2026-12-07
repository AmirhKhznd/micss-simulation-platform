import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, FolderOpen, RotateCcw, StepForward } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { FunctionalView, ModernWorkspaceView } from '../../types/micss';

interface DropdownItem {
  id: string;
  label: string;
  shortcut?: string;
  dividerAfter?: boolean;
  onSelect: () => void;
}

const MODERN_TABS: { id: ModernWorkspaceView; label: string }[] = [
  { id: 'simulation', label: 'Simulation Overview' },
  { id: 'scenarios', label: 'Scenario Management' },
  { id: 'policies', label: 'Policy Management Center' },
  { id: 'analytics', label: 'Analytics Center' },
];

export const MenuBar: React.FC = () => {
  const {
    activeMode,
    setActiveMode,
    setActiveSubScreen,
    setActiveModal,
    activeScenario,
    simStatus,
    runSimulation,
    pauseSimulation,
    resetSimulation,
    stepSimulationDay,
    lastFunctionalView,
  } = useMicss();

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isModernWorkspace =
    activeMode === 'simulation' ||
    activeMode === 'scenarios' ||
    activeMode === 'policies' ||
    activeMode === 'analytics';

  if (isModernWorkspace) {
    return (
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-xs font-medium text-slate-500 mr-1.5 whitespace-nowrap shrink-0">
              Enhanced Workspace:
            </span>
            {MODERN_TABS.map((tab) => {
              const active = activeMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveMode(tab.id)}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 border border-slate-200 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span className="font-mono-num hidden sm:inline">{activeScenario.fileTag}</span>
            <button
              type="button"
              onClick={() => setActiveMode(lastFunctionalView)}
              className="text-xs font-medium text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0"
            >
              Return to {lastFunctionalView.charAt(0).toUpperCase() + lastFunctionalView.slice(1)} View
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentView = activeMode as FunctionalView;

  const triggerProjectZipDownload = () => {
    const link = document.createElement('a');
    link.href = '/micss-project.zip';
    link.download = 'micss-project.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const sessionItems: DropdownItem[] = [
    { id: 'open', label: 'Open ...', onSelect: () => setActiveModal({ type: 'openScenario' }) },
    { id: 'save', label: 'Save ...', onSelect: () => setActiveModal({ type: 'savePolicies' }) },
    { id: 'downloadZip', label: 'Download Project (.zip)', dividerAfter: true, onSelect: triggerProjectZipDownload },
    { id: 'run', label: simStatus === 'Running' ? 'Continue (Running)' : 'Run', onSelect: runSimulation },
    { id: 'stop', label: 'Stop / Pause', dividerAfter: true, onSelect: pauseSimulation },
    { id: 'savePolicies', label: 'Save policies ...', onSelect: () => setActiveModal({ type: 'savePolicies' }) },
    { id: 'loadPolicies', label: 'Load policies ...', dividerAfter: true, onSelect: () => setActiveModal({ type: 'loadPolicies' }) },
    { id: 'policyDecisions', label: 'Policy Decisions', onSelect: () => setActiveModal({ type: 'policyDecisions' }) },
    { id: 'sessionInfo', label: 'Information ...', dividerAfter: true, onSelect: () => setActiveModal({ type: 'sessionInfo' }) },
    { id: 'compare', label: 'Compare', onSelect: () => setActiveMode('scenarios') },
  ];

  // Context-sensitive Information items (strictly matching Figure B.2, B.8, B.22, B.29)
  const informationByView: Record<FunctionalView, DropdownItem[]> = {
    marketing: [
      { id: 'main', label: 'Products Overview (Main)', onSelect: () => setActiveSubScreen('main') },
      { id: 'productInfo', label: 'Product information', onSelect: () => setActiveSubScreen('productInfo') },
      { id: 'contractsList', label: 'Contracts list', onSelect: () => setActiveSubScreen('contractsList') },
      { id: 'mps', label: 'Master production schedule', onSelect: () => setActiveSubScreen('mps') },
      { id: 'salesSummaryGraph', label: 'Sales summary graph', onSelect: () => setActiveSubScreen('salesSummaryGraph') },
      { id: 'forecast', label: 'Forecast', shortcut: 'Ctrl+F', onSelect: () => setActiveSubScreen('forecast') },
      { id: 'monthlySales', label: 'Monthly sales', onSelect: () => setActiveSubScreen('monthlySales') },
      { id: 'unitsSalesSummary', label: 'Units sales summary', onSelect: () => setActiveSubScreen('unitsSalesSummary') },
      { id: 'shipmentList', label: 'Shipment list', onSelect: () => setActiveSubScreen('shipmentList') },
      { id: 'updatedSales', label: 'Updated sales', onSelect: () => setActiveSubScreen('updatedSales') },
      { id: 'advertisingExpenses', label: 'Advertising Expenses', onSelect: () => setActiveSubScreen('advertisingExpenses') },
    ],
    production: [
      { id: 'main', label: 'Production Floor (Main)', onSelect: () => setActiveSubScreen('main') },
      { id: 'machineInfo', label: 'Machine information', onSelect: () => setActiveSubScreen('machineInfo') },
      { id: 'machinesUtilization', label: 'Machines utilization', onSelect: () => setActiveSubScreen('machinesUtilization') },
      { id: 'machinesTotalLoad', label: 'Machines total load (in hours)', onSelect: () => setActiveSubScreen('machinesTotalLoad') },
      { id: 'workOrderStatus', label: 'Work order status', onSelect: () => setActiveSubScreen('workOrderStatus') },
      { id: 'mps', label: 'Master production schedule', onSelect: () => setActiveSubScreen('mps') },
      { id: 'productionTimes', label: 'Production times', onSelect: () => setActiveSubScreen('productionTimes') },
      { id: 'roughCutCapacity', label: 'Rough Cut capacity', onSelect: () => setActiveSubScreen('roughCutCapacity') },
      { id: 'woLeadTimeStats', label: 'WO lead time statistics', onSelect: () => setActiveSubScreen('woLeadTimeStats') },
      { id: 'allProductsRouting', label: 'All products routing', onSelect: () => setActiveSubScreen('allProductsRouting') },
    ],
    purchasing: [
      { id: 'main', label: 'Raw Materials (Main)', onSelect: () => setActiveSubScreen('main') },
      { id: 'materialInfo', label: 'Material information', onSelect: () => setActiveSubScreen('materialInfo') },
      { id: 'consumedUnitsGraph', label: 'Consumed units graph', onSelect: () => setActiveSubScreen('consumedUnitsGraph') },
      { id: 'suppliersAvgLeadTime', label: 'Suppliers average lead time', onSelect: () => setActiveSubScreen('suppliersAvgLeadTime') },
      { id: 'purchasingForecast', label: 'Purchasing forecast', shortcut: 'Ctrl+F', onSelect: () => setActiveSubScreen('purchasingForecast') },
      { id: 'consumptionSummary', label: 'Consumption summary', onSelect: () => setActiveSubScreen('consumptionSummary') },
      { id: 'measurementsSummary', label: 'Measurements summary', onSelect: () => setActiveSubScreen('measurementsSummary') },
      { id: 'openOrdersFromVendors', label: 'Open orders from vendors', onSelect: () => setActiveSubScreen('openOrdersFromVendors') },
    ],
    finance: [
      { id: 'main', label: 'Profit and Loss Statement (Main)', onSelect: () => setActiveSubScreen('main') },
      { id: 'productCostAnalysis', label: 'Product cost analysis', onSelect: () => setActiveSubScreen('productCostAnalysis') },
      { id: 'contractCostAnalysis', label: 'Contract cost analysis', onSelect: () => setActiveSubScreen('contractCostAnalysis') },
      { id: 'currentYearReport', label: 'Current year report', onSelect: () => setActiveSubScreen('currentYearReport') },
      { id: 'lastYearReport', label: 'Last year report', onSelect: () => setActiveSubScreen('lastYearReport') },
      { id: 'marginalProfitsSummary', label: 'Marginal profits summary', onSelect: () => setActiveSubScreen('marginalProfitsSummary') },
      { id: 'productsThroughputSummary', label: 'Products throughput summary', onSelect: () => setActiveSubScreen('productsThroughputSummary') },
      { id: 'contractsThroughputSummary', label: 'Contracts throughput summary', onSelect: () => setActiveSubScreen('contractsThroughputSummary') },
      { id: 'evaMeasurement', label: 'EVA measurement', onSelect: () => setActiveSubScreen('evaMeasurement') },
    ],
  };

  // Actions: documented ONLY in Purchasing (Figure B.24). Not documented in Marketing, Production, or Finance.
  const actionsByView: Partial<Record<FunctionalView, DropdownItem[]>> = {
    purchasing: [
      { id: 'order', label: 'Order', onSelect: () => setActiveModal({ type: 'manualOrder' }) },
      { id: 'suppliers', label: 'Suppliers', onSelect: () => setActiveSubScreen('suppliers') },
    ],
  };

  // Policies: Marketing (Figure B.4), Production (Figure B.13), Purchasing (Figure B.26). None in Finance!
  const policiesByView: Partial<Record<FunctionalView, DropdownItem[]>> = {
    marketing: [
      { id: 'productParameters', label: 'Product parameters', onSelect: () => setActiveSubScreen('productParameters') },
      { id: 'marketingProductionLinks', label: 'Marketing-production links', onSelect: () => setActiveSubScreen('marketingProductionLinks') },
    ],
    production: [
      { id: 'rawMaterialRelease', label: 'Raw material release', onSelect: () => setActiveSubScreen('rawMaterialRelease') },
      { id: 'machinePolicy', label: 'Machine policy', onSelect: () => setActiveSubScreen('machinePolicy') },
      { id: 'workOrderPlanning', label: 'Work order planning', onSelect: () => setActiveSubScreen('workOrderPlanning') },
      { id: 'redLevelPolicy', label: 'Red level policy', onSelect: () => setActiveSubScreen('redLevelPolicy') },
      { id: 'planningForContracts', label: 'Planning for contracts', onSelect: () => setActiveSubScreen('planningForContracts') },
    ],
    purchasing: [
      { id: 'materialParameters', label: 'Material parameters', onSelect: () => setActiveSubScreen('materialParameters') },
    ],
  };

  const helpItems: DropdownItem[] = [
    { id: 'contents', label: 'Contents', onSelect: () => setActiveModal({ type: 'help', topicId: 'overview' }) },
    { id: 'contextHelp', label: `Help on ${currentView.charAt(0).toUpperCase() + currentView.slice(1)} View`, onSelect: () => setActiveModal({ type: 'help', topicId: currentView }) },
  ];

  const menuMenus: { id: string; label: string; items: DropdownItem[] }[] = [
    { id: 'Session', label: 'Session', items: sessionItems },
    { id: 'Information', label: 'Information', items: informationByView[currentView] },
  ];

  if (actionsByView[currentView]) {
    menuMenus.push({ id: 'Actions', label: 'Actions', items: actionsByView[currentView]! });
  }
  if (policiesByView[currentView]) {
    menuMenus.push({ id: 'Policies', label: 'Policies', items: policiesByView[currentView]! });
  }
  menuMenus.push({ id: 'Help', label: 'Help', items: helpItems });

  return (
    <div ref={barRef} className="bg-slate-50 border-b border-slate-200 relative z-20">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-1.5 flex flex-wrap items-center justify-between gap-3">
        {/* Context-Sensitive MICSS Menu Bar */}
        <div className="flex items-center gap-1" role="menubar" aria-label="MICSS context menu bar">
          {menuMenus.map((menu) => {
            const isOpen = openMenu === menu.id;
            return (
              <div key={menu.id} className="relative">
                <button
                  type="button"
                  role="menuitem"
                  aria-haspopup="true"
                  aria-expanded={isOpen}
                  onClick={() => setOpenMenu(isOpen ? null : menu.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isOpen
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  {menu.label}
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>

                {isOpen && (
                  <div
                    role="menu"
                    aria-label={`${menu.label} menu`}
                    className="absolute left-0 top-full mt-1 w-64 bg-white border border-slate-200 rounded-md shadow-lg py-1 z-40"
                  >
                    {menu.items.map((item) => (
                      <React.Fragment key={item.id}>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            item.onSelect();
                            setOpenMenu(null);
                          }}
                          className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-sky-50 hover:text-sky-900 flex items-center justify-between gap-2"
                        >
                          <span>{item.label}</span>
                          {item.shortcut && (
                            <span className="text-[11px] font-mono-num text-slate-400">
                              {item.shortcut}
                            </span>
                          )}
                        </button>
                        {item.dividerAfter && <div className="my-1 border-t border-slate-100" />}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Original Toolbar Shortcuts (Open, Step +1 Day, Reset) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'openScenario' })}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <FolderOpen className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-mono-num">{activeScenario.fileTag}</span>
          </button>

          <button
            type="button"
            onClick={stepSimulationDay}
            disabled={simStatus === 'Ended'}
            title="Advance demonstration clock by 1 work day"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <StepForward className="w-3.5 h-3.5 text-sky-700" />
            Step +1 Day
          </button>

          <button
            type="button"
            onClick={resetSimulation}
            title="Reset active scenario to initial state"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};
