import React from 'react';
import { AlertTriangle, ArrowLeft, BookOpen, HelpCircle } from 'lucide-react';
import { useMicss } from '../../state/MicssContext';
import { AppMode, FunctionalView } from '../../types/micss';

const VIEW_TITLES: Record<AppMode, string> = {
  marketing: 'Marketing View',
  production: 'Production View',
  purchasing: 'Purchasing View',
  finance: 'Finance View',
  simulation: 'Simulation Workspace',
  scenarios: 'Scenario Management',
  policies: 'Policy Management Center',
  analytics: 'Analytics & Performance Center',
};

const SUBSCREEN_LABELS: Record<string, string> = {
  main: '',
  productInfo: 'Product Information',
  contractsList: 'Contracts List',
  mps: 'Master Production Schedule',
  salesSummaryGraph: 'Sales Summary Graph',
  forecast: 'Forecast',
  monthlySales: 'Monthly Sales',
  unitsSalesSummary: 'Units Sales Summary',
  shipmentList: 'Shipment List',
  updatedSales: 'Updated Sales',
  advertisingExpenses: 'Advertising Expenses',
  productParameters: 'Product Parameters',
  marketingProductionLinks: 'Marketing-Production Links',
  machineInfo: 'Machine Information',
  machinesUtilization: 'Machines Utilization',
  machinesTotalLoad: 'Machines Total Load (in hours)',
  workOrderStatus: 'Work Order Status (WO Diagram)',
  productionTimes: 'Production Times',
  roughCutCapacity: 'Rough Cut Capacity',
  woLeadTimeStats: 'WO Lead Time Statistics',
  allProductsRouting: 'All Products Routing',
  rawMaterialRelease: 'Raw Material Release',
  machinePolicy: 'Machine Policy',
  workOrderPlanning: 'Work Order Planning',
  redLevelPolicy: 'Red Level Policy',
  planningForContracts: 'Planning for Contracts',
  materialInfo: 'Material Information',
  consumedUnitsGraph: 'Consumed Units Graph',
  suppliersAvgLeadTime: 'Suppliers Average Lead Time',
  purchasingForecast: 'Purchasing Forecast',
  consumptionSummary: 'Consumption Summary',
  measurementsSummary: 'Measurements Summary',
  openOrdersFromVendors: 'Open Orders from Vendors',
  suppliers: 'Suppliers',
  materialParameters: 'Material Parameters',
  productCostAnalysis: 'Product Cost Analysis',
  contractCostAnalysis: 'Contract Cost Analysis',
  currentYearReport: 'Current Year Report',
  lastYearReport: 'Last Year Report',
  marginalProfitsSummary: 'Marginal Profits Summary',
  productsThroughputSummary: 'Products Throughput Summary',
  contractsThroughputSummary: 'Contracts Throughput Summary',
  evaMeasurement: 'EVA Measurement',
};

export const StatusBand: React.FC = () => {
  const {
    activeMode,
    activeSubScreen,
    setActiveSubScreen,
    viewTotalLoad,
    setViewTotalLoad,
    marketingViewGraph,
    setMarketingViewGraph,
    financeSummaryGraphs,
    setFinanceSummaryGraphs,
    setActiveModal,
    materialRedFlags,
    orderRedFlags,
    navigateToViewScreen,
  } = useMicss();

  const isFunctional =
    activeMode === 'marketing' ||
    activeMode === 'production' ||
    activeMode === 'purchasing' ||
    activeMode === 'finance';

  const subLabel = SUBSCREEN_LABELS[activeSubScreen] || '';

  return (
    <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setActiveModal({ type: 'legend' })}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5 text-slate-500" />
          Legend
        </button>

        {isFunctional && activeSubScreen !== 'main' && (
          <button
            type="button"
            onClick={() => setActiveSubScreen('main')}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-sky-700 bg-sky-50 rounded-md hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Main Workspace
          </button>
        )}

        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
            {VIEW_TITLES[activeMode]}
          </h1>
          {subLabel && (
            <>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span className="text-xs sm:text-sm font-medium text-slate-600 truncate">
                {subLabel}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-3">
        {/* Red-line warning indicators documented on pages 298 & 304 */}
        {materialRedFlags.length > 0 && (
          <button
            type="button"
            onClick={() => navigateToViewScreen('purchasing', 'main')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Material Red Flag: {materialRedFlags.map((m) => m.id).join(', ')}
          </button>
        )}

        {orderRedFlags.length > 0 && (
          <button
            type="button"
            onClick={() => navigateToViewScreen('marketing', 'shipmentList')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Red-Level Orders: {orderRedFlags.join(', ')}
          </button>
        )}

        {/* View-specific Status Band checkboxes */}
        {activeMode === 'marketing' && activeSubScreen === 'main' && (
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={marketingViewGraph}
              onChange={(e) => setMarketingViewGraph(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
            />
            View graph
          </label>
        )}

        {activeMode === 'production' && activeSubScreen === 'main' && (
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={viewTotalLoad}
              onChange={(e) => setViewTotalLoad(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
            />
            View total load
          </label>
        )}

        {activeMode === 'finance' && activeSubScreen === 'main' && (
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={financeSummaryGraphs}
              onChange={(e) => setFinanceSummaryGraphs(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
            />
            Summary graphs
          </label>
        )}

        <button
          type="button"
          onClick={() =>
            setActiveModal({
              type: 'help',
              topicId: isFunctional ? (activeMode as FunctionalView) : 'overview',
            })
          }
          aria-label="Contextual help for current view"
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
        >
          <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
          Help
        </button>
      </div>
    </div>
  );
};
