import React from 'react';
import { MicssProvider, useMicss } from './state/MicssContext';
import { TopHeader } from './components/layout/TopHeader';
import { MenuBar } from './components/layout/MenuBar';
import { StatusRail } from './components/layout/StatusRail';
import { StatusBand } from './components/layout/StatusBand';
import { NotificationTray } from './components/layout/NotificationTray';
import { HelpModal } from './components/common/HelpModal';
import {
  LegendModal,
  LoadPoliciesModal,
  OpenScenarioModal,
  PolicyDecisionsModal,
  SavePoliciesModal,
  SessionInfoModal,
} from './components/common/SessionModals';
import { MarketingDashboard } from './views/marketing/MarketingDashboard';
import { MarketingInformationScreens } from './views/marketing/MarketingInformationScreens';
import { MarketingPoliciesScreens } from './views/marketing/MarketingPoliciesScreens';
import { ProductionFloorDashboard } from './views/production/ProductionFloorDashboard';
import { ProductionInformationScreens } from './views/production/ProductionInformationScreens';
import { ProductionPoliciesScreens } from './views/production/ProductionPoliciesScreens';
import { MachineDetailModal } from './views/production/MachineDetailModal';
import { PurchasingDashboard } from './views/purchasing/PurchasingDashboard';
import { PurchasingInformationScreens } from './views/purchasing/PurchasingInformationScreens';
import {
  ManualOrderModal,
  PurchasingActionsAndPolicies,
} from './views/purchasing/PurchasingActionsAndPolicies';
import { FinanceDashboard } from './views/finance/FinanceDashboard';
import { FinanceInformationScreens } from './views/finance/FinanceInformationScreens';
import { SimulationWorkspaceView } from './workspace/SimulationWorkspaceView';
import { ScenarioManagementView } from './workspace/ScenarioManagementView';
import { PolicyManagementCenterView } from './workspace/PolicyManagementCenterView';
import { AnalyticsCenterView } from './workspace/AnalyticsCenterView';

const MARKETING_INFO_SCREENS = new Set([
  'productInfo',
  'contractsList',
  'mps',
  'salesSummaryGraph',
  'forecast',
  'monthlySales',
  'unitsSalesSummary',
  'shipmentList',
  'updatedSales',
  'advertisingExpenses',
]);

const MARKETING_POLICY_SCREENS = new Set([
  'productParameters',
  'marketingProductionLinks',
]);

const PRODUCTION_INFO_SCREENS = new Set([
  'machineInfo',
  'machinesUtilization',
  'machinesTotalLoad',
  'workOrderStatus',
  'mps',
  'productionTimes',
  'roughCutCapacity',
  'woLeadTimeStats',
  'allProductsRouting',
]);

const PRODUCTION_POLICY_SCREENS = new Set([
  'rawMaterialRelease',
  'machinePolicy',
  'workOrderPlanning',
  'redLevelPolicy',
  'planningForContracts',
]);

const PURCHASING_INFO_SCREENS = new Set([
  'materialInfo',
  'consumedUnitsGraph',
  'suppliersAvgLeadTime',
  'purchasingForecast',
  'consumptionSummary',
  'measurementsSummary',
  'openOrdersFromVendors',
]);

const PURCHASING_ACTION_POLICY_SCREENS = new Set([
  'suppliers',
  'materialParameters',
]);

const MicssShell: React.FC = () => {
  const { activeMode, activeSubScreen, activeModal, setActiveModal } = useMicss();

  const renderMainWorkspace = () => {
    if (activeMode === 'marketing') {
      if (MARKETING_INFO_SCREENS.has(activeSubScreen)) return <MarketingInformationScreens />;
      if (MARKETING_POLICY_SCREENS.has(activeSubScreen)) return <MarketingPoliciesScreens />;
      return <MarketingDashboard />;
    }

    if (activeMode === 'production') {
      if (PRODUCTION_INFO_SCREENS.has(activeSubScreen)) return <ProductionInformationScreens />;
      if (PRODUCTION_POLICY_SCREENS.has(activeSubScreen)) return <ProductionPoliciesScreens />;
      return <ProductionFloorDashboard />;
    }

    if (activeMode === 'purchasing') {
      if (PURCHASING_INFO_SCREENS.has(activeSubScreen)) return <PurchasingInformationScreens />;
      if (PURCHASING_ACTION_POLICY_SCREENS.has(activeSubScreen)) return <PurchasingActionsAndPolicies />;
      return <PurchasingDashboard />;
    }

    if (activeMode === 'finance') {
      if (activeSubScreen !== 'main') return <FinanceInformationScreens />;
      return <FinanceDashboard />;
    }

    if (activeMode === 'simulation') return <SimulationWorkspaceView />;
    if (activeMode === 'scenarios') return <ScenarioManagementView />;
    if (activeMode === 'policies') return <PolicyManagementCenterView />;
    if (activeMode === 'analytics') return <AnalyticsCenterView />;

    return <MarketingDashboard />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-slate-900">
      <TopHeader />
      <MenuBar />

      <div className="flex-1 max-w-[1600px] w-full mx-auto px-4 lg:px-6 py-5 flex flex-col lg:flex-row gap-5">
        <StatusRail />

        <main className="flex-1 min-w-0 space-y-4">
          <StatusBand />
          {renderMainWorkspace()}
        </main>
      </div>

      {/* Modal Layer */}
      {activeModal?.type === 'help' && (
        <HelpModal
          initialTopicId={activeModal.topicId}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal?.type === 'legend' && (
        <LegendModal onClose={() => setActiveModal(null)} />
      )}
      {activeModal?.type === 'sessionInfo' && (
        <SessionInfoModal onClose={() => setActiveModal(null)} />
      )}
      {activeModal?.type === 'savePolicies' && (
        <SavePoliciesModal onClose={() => setActiveModal(null)} />
      )}
      {activeModal?.type === 'loadPolicies' && (
        <LoadPoliciesModal onClose={() => setActiveModal(null)} />
      )}
      {activeModal?.type === 'policyDecisions' && (
        <PolicyDecisionsModal onClose={() => setActiveModal(null)} />
      )}
      {activeModal?.type === 'openScenario' && (
        <OpenScenarioModal onClose={() => setActiveModal(null)} />
      )}
      {activeModal?.type === 'machineDetail' && (
        <MachineDetailModal
          machineId={activeModal.machineId}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal?.type === 'manualOrder' && (
        <ManualOrderModal
          defaultMaterial={activeModal.defaultMaterial}
          onClose={() => setActiveModal(null)}
        />
      )}

      <NotificationTray />
    </div>
  );
};

export default function App() {
  return (
    <MicssProvider>
      <MicssShell />
    </MicssProvider>
  );
}
