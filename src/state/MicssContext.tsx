import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppMode,
  FunctionalView,
  MarketingLinksPolicy,
  MaterialId,
  MaterialState,
  NotificationItem,
  PolicyDecisionLog,
  PolicyPreset,
  ProductId,
  ProductState,
  ProductionPolicies,
  SimulationRunStatus,
  SimulationScenario,
  WorkCenterId,
} from '../types/micss';
import { INITIAL_SCENARIOS } from '../data/scenarios';
import {
  advanceDemoSimulationDay,
  getMaterialRedFlags,
  getOrderRedFlags,
} from '../utils/calculations';

export type ActiveModalType =
  | null
  | { type: 'help'; topicId: string }
  | { type: 'legend' }
  | { type: 'sessionInfo' }
  | { type: 'savePolicies' }
  | { type: 'loadPolicies' }
  | { type: 'policyDecisions' }
  | { type: 'openScenario' }
  | { type: 'machineDetail'; machineId: string }
  | { type: 'manualOrder'; defaultMaterial?: MaterialId };

interface MicssContextValue {
  // Navigation
  activeMode: AppMode;
  setActiveMode: (mode: AppMode) => void;
  lastFunctionalView: FunctionalView;
  activeSubScreen: string;
  setActiveSubScreen: (screen: string) => void;
  navigateToViewScreen: (view: FunctionalView, subScreen?: string) => void;

  // View toggles from Status Band
  viewTotalLoad: boolean;
  setViewTotalLoad: (v: boolean) => void;
  marketingViewGraph: boolean;
  setMarketingViewGraph: (v: boolean) => void;
  financeSummaryGraphs: boolean;
  setFinanceSummaryGraphs: (v: boolean) => void;

  // Selections
  selectedWorkOrder: string;
  setSelectedWorkOrder: (wo: string) => void;
  openWorkOrderStatus: (wo: string) => void;
  selectedProductId: ProductId;
  setSelectedProductId: (id: ProductId) => void;

  // Modals & Notifications
  activeModal: ActiveModalType;
  setActiveModal: (modal: ActiveModalType) => void;
  notifications: NotificationItem[];
  pushNotification: (item: Omit<NotificationItem, 'id' | 'timestamp'>) => void;
  dismissNotification: (id: string) => void;

  // Simulation Status & Controls
  simStatus: SimulationRunStatus;
  simSpeed: 1 | 2 | 5;
  setSimSpeed: (speed: 1 | 2 | 5) => void;
  runSimulation: () => void;
  pauseSimulation: () => void;
  resetSimulation: () => void;
  stepSimulationDay: () => void;

  // Active Scenario Data
  scenarios: SimulationScenario[];
  activeScenario: SimulationScenario;
  selectScenario: (scenarioId: string) => void;
  createScenario: (name: string, description: string, baseId?: string) => void;
  duplicateScenario: (scenarioId: string) => void;
  updateScenarioMeta: (scenarioId: string, name: string, description: string, demandMultiplier: number) => void;
  deleteScenario: (scenarioId: string) => void;

  // Operational Mutators (Policies, Actions, Finance toggles)
  updateProductParameters: (
    updates: Record<ProductId, { qlt: number; price: number; safetyStock: number; redLineTime: number }>
  ) => void;
  updateMarketingLinks: (links: MarketingLinksPolicy) => void;
  updateProductionPolicies: (policies: ProductionPolicies) => void;
  releaseManualMpsOrder: (orderId: string) => void;
  updateMaterialParameters: (
    updates: Record<MaterialId, { maxLevel: number; orderLevel: number; redLineLevel: number }>
  ) => void;
  placePurchaseOrder: (material: MaterialId, supplierName: 'Abc' | 'Fast', qty: number) => void;
  setDefaultSupplierForMaterial: (material: MaterialId, supplierName: 'Abc' | 'Fast') => void;
  togglePnlAddedValue: (val: boolean) => void;
  resetPoliciesToScenarioBaseline: () => void;

  // Presets & Decision History
  policyPresets: PolicyPreset[];
  savePolicyPreset: (name: string, description: string) => void;
  loadPolicyPreset: (presetId: string) => void;
  decisionLog: PolicyDecisionLog[];

  // Derived Global Alerts
  materialRedFlags: MaterialState[];
  orderRedFlags: ProductId[];
}

const PRESETS_STORAGE_KEY = 'micss_policy_presets_v1';

const MicssContext = createContext<MicssContextValue | null>(null);

export const MicssProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [scenarios, setScenarios] = useState<SimulationScenario[]>(() =>
    JSON.parse(JSON.stringify(INITIAL_SCENARIOS))
  );
  const [activeScenarioId, setActiveScenarioId] = useState<string>(INITIAL_SCENARIOS[0].id);

  // Navigation
  const [activeMode, setActiveModeState] = useState<AppMode>('marketing');
  const [lastFunctionalView, setLastFunctionalView] = useState<FunctionalView>('marketing');
  const [activeSubScreen, setActiveSubScreen] = useState<string>('main');

  // Status band toggles
  const [viewTotalLoad, setViewTotalLoad] = useState(false);
  const [marketingViewGraph, setMarketingViewGraph] = useState(false);
  const [financeSummaryGraphs, setFinanceSummaryGraphs] = useState(false);

  // Selections
  const [selectedWorkOrder, setSelectedWorkOrder] = useState('W62');
  const [selectedProductId, setSelectedProductId] = useState<ProductId>('A1');

  // Modals & Notifications
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Simulation runtime
  const [simStatus, setSimStatus] = useState<SimulationRunStatus>('Pause');
  const [simSpeed, setSimSpeed] = useState<1 | 2 | 5>(1);
  const tickRef = useRef(1);

  // Policy Presets & Decision Log
  const [policyPresets, setPolicyPresets] = useState<PolicyPreset[]>(() => {
    try {
      const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [decisionLog, setDecisionLog] = useState<PolicyDecisionLog[]>([
    {
      id: 'dec-init',
      timestamp: '01/01/98 08:00',
      area: 'Session',
      summary: 'Loaded adv200.mcb baseline configuration (Save setups, Complete WO, Immediate release).',
    },
  ]);

  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === activeScenarioId) ?? scenarios[0],
    [scenarios, activeScenarioId]
  );

  const pushNotification = useCallback(
    (item: Omit<NotificationItem, 'id' | 'timestamp'>) => {
      const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setNotifications((prev) => [
        { ...item, id, timestamp: `${activeScenario.clockDate} ${activeScenario.clockTime}` },
        ...prev.slice(0, 3),
      ]);
    },
    [activeScenario.clockDate, activeScenario.clockTime]
  );

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const appendDecision = useCallback(
    (area: PolicyDecisionLog['area'], summary: string) => {
      setDecisionLog((prev) => [
        {
          id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: `${activeScenario.clockDate} ${activeScenario.clockTime}`,
          area,
          summary,
        },
        ...prev,
      ]);
    },
    [activeScenario.clockDate, activeScenario.clockTime]
  );

  const setActiveMode = useCallback((mode: AppMode) => {
    setActiveModeState(mode);
    setActiveSubScreen('main');
    if (mode === 'marketing' || mode === 'production' || mode === 'purchasing' || mode === 'finance') {
      setLastFunctionalView(mode);
    }
  }, []);

  const navigateToViewScreen = useCallback((view: FunctionalView, subScreen = 'main') => {
    setActiveModeState(view);
    setLastFunctionalView(view);
    setActiveSubScreen(subScreen);
  }, []);

  const openWorkOrderStatus = useCallback((wo: string) => {
    setSelectedWorkOrder(wo);
    setActiveModeState('production');
    setLastFunctionalView('production');
    setActiveSubScreen('workOrderStatus');
  }, []);

  const updateActiveScenario = useCallback(
    (updater: (prev: SimulationScenario) => SimulationScenario) => {
      setScenarios((prev) =>
        prev.map((s) => (s.id === activeScenarioId ? updater(s) : s))
      );
    },
    [activeScenarioId]
  );

  const stepSimulationDay = useCallback(() => {
    tickRef.current += 1;
    updateActiveScenario((s) => {
      const next = advanceDemoSimulationDay({
        clockDate: s.clockDate,
        sessionEndDate: s.sessionEndDate,
        products: s.products,
        materials: s.materials,
        loads: s.workCenterLoads,
        cash: s.cash,
        profitYtd: s.profitYtd,
        reputation: s.reputation,
        demandMultiplier: s.demandMultiplier,
        tickSeed: tickRef.current,
      });
      if (next.ended) {
        setSimStatus('Ended');
      }
      return {
        ...s,
        clockDate: next.clockDate,
        clockDay: next.clockDay,
        clockTime: next.clockTime,
        products: next.products,
        materials: next.materials,
        workCenterLoads: next.loads,
        cash: next.cash,
        profitYtd: next.profitYtd,
        reputation: next.reputation,
      };
    });
  }, [updateActiveScenario]);

  const runSimulation = useCallback(() => {
    if (simStatus === 'Ended') return;
    setSimStatus('Running');
  }, [simStatus]);

  const pauseSimulation = useCallback(() => {
    if (simStatus === 'Running') {
      setSimStatus('Pause');
    }
  }, [simStatus]);

  const resetSimulation = useCallback(() => {
    setSimStatus('Pause');
    const template = INITIAL_SCENARIOS.find((s) => s.id === activeScenarioId) ?? INITIAL_SCENARIOS[0];
    setScenarios((prev) =>
      prev.map((s) =>
        s.id === activeScenarioId ? JSON.parse(JSON.stringify(template)) : s
      )
    );
    pushNotification({
      severity: 'info',
      title: 'Scenario Reset',
      message: `${activeScenario.fileTag} restored to initial state (01/01/98 08:00).`,
    });
  }, [activeScenarioId, activeScenario.fileTag, pushNotification]);

  // Simulation timer loop when Running
  useEffect(() => {
    if (simStatus !== 'Running') return;
    const intervalMs = simSpeed === 5 ? 450 : simSpeed === 2 ? 1000 : 1800;
    const timer = window.setInterval(() => {
      stepSimulationDay();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [simStatus, simSpeed, stepSimulationDay]);

  const selectScenario = useCallback(
    (scenarioId: string) => {
      setSimStatus('Pause');
      setActiveScenarioId(scenarioId);
      const found = scenarios.find((s) => s.id === scenarioId);
      if (found) {
        pushNotification({
          severity: 'info',
          title: 'Scenario Loaded',
          message: `Switched active workspace to ${found.name}.`,
        });
        appendDecision('Session', `Opened scenario ${found.fileTag}.`);
      }
    },
    [scenarios, pushNotification, appendDecision]
  );

  const createScenario = useCallback(
    (name: string, description: string, baseId?: string) => {
      const base = scenarios.find((s) => s.id === baseId) ?? activeScenario;
      const newId = `scenario-custom-${Date.now()}`;
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 24);
      const created: SimulationScenario = {
        ...JSON.parse(JSON.stringify(base)),
        id: newId,
        name: name.trim(),
        fileTag: `${slug || 'custom'}.mcb`,
        description: description.trim() || 'Custom user demonstration scenario.',
        isBaseline: false,
      };
      setScenarios((prev) => [...prev, created]);
      setActiveScenarioId(newId);
      pushNotification({
        severity: 'success',
        title: 'Scenario Created',
        message: `Created and activated "${created.name}".`,
      });
    },
    [scenarios, activeScenario, pushNotification]
  );

  const duplicateScenario = useCallback(
    (scenarioId: string) => {
      const src = scenarios.find((s) => s.id === scenarioId);
      if (!src) return;
      const newId = `scenario-copy-${Date.now()}`;
      const copy: SimulationScenario = {
        ...JSON.parse(JSON.stringify(src)),
        id: newId,
        name: `${src.name} (Copy)`,
        fileTag: src.fileTag.replace('.mcb', '-copy.mcb'),
        isBaseline: false,
      };
      setScenarios((prev) => [...prev, copy]);
      pushNotification({
        severity: 'success',
        title: 'Scenario Duplicated',
        message: `Created "${copy.name}".`,
      });
    },
    [scenarios, pushNotification]
  );

  const updateScenarioMeta = useCallback(
    (scenarioId: string, name: string, description: string, demandMultiplier: number) => {
      setScenarios((prev) =>
        prev.map((s) =>
          s.id === scenarioId
            ? { ...s, name: name.trim(), description: description.trim(), demandMultiplier }
            : s
        )
      );
      pushNotification({
        severity: 'success',
        title: 'Scenario Updated',
        message: `Saved configuration changes for "${name}".`,
      });
    },
    [pushNotification]
  );

  const deleteScenario = useCallback(
    (scenarioId: string) => {
      const target = scenarios.find((s) => s.id === scenarioId);
      if (!target || target.isBaseline) return;
      setScenarios((prev) => prev.filter((s) => s.id !== scenarioId));
      if (activeScenarioId === scenarioId) {
        setActiveScenarioId(INITIAL_SCENARIOS[0].id);
      }
      pushNotification({
        severity: 'info',
        title: 'Scenario Removed',
        message: `Deleted "${target.name}".`,
      });
    },
    [scenarios, activeScenarioId, pushNotification]
  );

  const updateProductParameters = useCallback(
    (
      updates: Record<ProductId, { qlt: number; price: number; safetyStock: number; redLineTime: number }>
    ) => {
      updateActiveScenario((s) => ({
        ...s,
        products: s.products.map((p) => ({
          ...p,
          ...updates[p.id],
        })),
      }));
      appendDecision('Marketing', 'Updated Product Parameters (QLT, Price, Safety Stock, Red Line Time).');
      pushNotification({
        severity: 'success',
        title: 'Product Parameters Saved',
        message: 'Updated pricing, quoted lead times, safety stock, and red-line thresholds.',
      });
    },
    [updateActiveScenario, appendDecision, pushNotification]
  );

  const updateMarketingLinks = useCallback(
    (links: MarketingLinksPolicy) => {
      updateActiveScenario((s) => ({ ...s, marketingLinks: links }));
      appendDecision('Marketing', 'Updated Marketing-Production link preferences.');
      pushNotification({
        severity: 'success',
        title: 'Marketing-Production Links Saved',
        message: 'Coordination rules updated.',
      });
    },
    [updateActiveScenario, appendDecision, pushNotification]
  );

  const updateProductionPolicies = useCallback(
    (policies: ProductionPolicies) => {
      updateActiveScenario((s) => ({
        ...s,
        productionPolicies: policies,
        machines: s.machines.map((m) => ({
          ...m,
          dispatchPolicy: policies.machinePolicies[m.workCenter].dispatchPolicy,
          woAcceptance: policies.machinePolicies[m.workCenter].woAcceptance,
        })),
      }));
      appendDecision(
        'Production',
        `Updated Production Policies (Release: ${policies.materialReleaseMode}, Min Batch: ${policies.minProductionBatch}, Red-Line Expedite: ${policies.redLineLevelPolicyEnabled ? 'ON' : 'OFF'}).`
      );
      pushNotification({
        severity: 'success',
        title: 'Production Policies Updated',
        message: 'Floor machine dispatch, release mode, and planning rules applied.',
      });
    },
    [updateActiveScenario, appendDecision, pushNotification]
  );

  const releaseManualMpsOrder = useCallback(
    (orderId: string) => {
      updateActiveScenario((s) => ({
        ...s,
        mpsOrders: s.mpsOrders.map((o) =>
          o.id === orderId ? { ...o, released: true } : o
        ),
      }));
      appendDecision('Production', `Manually released MPS order ${orderId} to the shop floor.`);
      pushNotification({
        severity: 'success',
        title: 'Material Released',
        message: `Order ${orderId} released to Gating Operation (GT).`,
      });
    },
    [updateActiveScenario, appendDecision, pushNotification]
  );

  const updateMaterialParameters = useCallback(
    (
      updates: Record<MaterialId, { maxLevel: number; orderLevel: number; redLineLevel: number }>
    ) => {
      updateActiveScenario((s) => ({
        ...s,
        materials: s.materials.map((m) => ({
          ...m,
          ...updates[m.id],
        })),
      }));
      appendDecision('Purchasing', 'Updated Material Parameters (Max Level, Order Level, Red Line Level).');
      pushNotification({
        severity: 'success',
        title: 'Material Parameters Saved',
        message: 'Replenishment ceilings, reorder points, and red-line levels updated.',
      });
    },
    [updateActiveScenario, appendDecision, pushNotification]
  );

  const placePurchaseOrder = useCallback(
    (material: MaterialId, supplierName: 'Abc' | 'Fast', qty: number) => {
      const poId = `PO-${Math.floor(1050 + Math.random() * 8900)}`;
      updateActiveScenario((s) => {
        const sup = s.suppliers.find((x) => x.name === supplierName);
        const leadDays = sup ? sup.qltDays : 14;
        return {
          ...s,
          materials: s.materials.map((m) =>
            m.id === material ? { ...m, onOrder: m.onOrder + qty } : m
          ),
          openVendorOrders: [
            {
              id: poId,
              material,
              supplier: supplierName,
              qty,
              orderDate: s.clockDate,
              expectedDate: leadDays <= 5 ? '01/06/98' : '03/03/98',
              status: 'Scheduled',
            },
            ...s.openVendorOrders,
          ],
        };
      });
      appendDecision('Purchasing', `Placed manual order ${poId}: ${qty} units of ${material} from ${supplierName}.`);
      pushNotification({
        severity: 'success',
        title: 'Purchase Order Submitted',
        message: `Ordered ${qty.toLocaleString()} units of ${material} from ${supplierName} (${poId}).`,
      });
    },
    [updateActiveScenario, appendDecision, pushNotification]
  );

  const setDefaultSupplierForMaterial = useCallback(
    (material: MaterialId, supplierName: 'Abc' | 'Fast') => {
      updateActiveScenario((s) => ({
        ...s,
        suppliers: s.suppliers.map((sup) => ({
          ...sup,
          isDefaultFor: {
            ...sup.isDefaultFor,
            [material]: sup.name === supplierName,
          },
        })),
      }));
      appendDecision('Purchasing', `Set ${supplierName} as primary supplier (C) for ${material}.`);
      pushNotification({
        severity: 'info',
        title: 'Primary Supplier Changed',
        message: `${supplierName} is now supplier of choice for ${material}.`,
      });
    },
    [updateActiveScenario, appendDecision, pushNotification]
  );

  const togglePnlAddedValue = useCallback(
    (val: boolean) => {
      updateActiveScenario((s) => ({
        ...s,
        pnlLastYear: { ...s.pnlLastYear, withAddedValue: val },
        pnlCurrentYear: { ...s.pnlCurrentYear, withAddedValue: val },
      }));
    },
    [updateActiveScenario]
  );

  const resetPoliciesToScenarioBaseline = useCallback(() => {
    const template = INITIAL_SCENARIOS[0];
    updateActiveScenario((s) => ({
      ...s,
      products: s.products.map((p) => {
        const baseP = template.products.find((bp) => bp.id === p.id)!;
        return {
          ...p,
          qlt: baseP.qlt,
          price: baseP.price,
          safetyStock: baseP.safetyStock,
          redLineTime: baseP.redLineTime,
        };
      }),
      materials: s.materials.map((m) => {
        const baseM = template.materials.find((bm) => bm.id === m.id)!;
        return {
          ...m,
          maxLevel: baseM.maxLevel,
          orderLevel: baseM.orderLevel,
          redLineLevel: baseM.redLineLevel,
        };
      }),
      productionPolicies: JSON.parse(JSON.stringify(template.productionPolicies)),
      marketingLinks: JSON.parse(JSON.stringify(template.marketingLinks)),
    }));
    appendDecision('Session', 'Reset all Marketing, Production, and Purchasing policies to adv200.mcb defaults.');
    pushNotification({
      severity: 'info',
      title: 'Policies Reset',
      message: 'All functional policies restored to adv200.mcb defaults.',
    });
  }, [updateActiveScenario, appendDecision, pushNotification]);

  const savePolicyPreset = useCallback(
    (name: string, description: string) => {
      const productParams = {} as PolicyPreset['productParams'];
      for (const p of activeScenario.products) {
        productParams[p.id] = {
          qlt: p.qlt,
          price: p.price,
          safetyStock: p.safetyStock,
          redLineTime: p.redLineTime,
        };
      }
      const materialParams = {} as PolicyPreset['materialParams'];
      for (const m of activeScenario.materials) {
        materialParams[m.id] = {
          maxLevel: m.maxLevel,
          orderLevel: m.orderLevel,
          redLineLevel: m.redLineLevel,
        };
      }
      const preset: PolicyPreset = {
        id: `preset-${Date.now()}`,
        name: name.trim(),
        createdAt: `${activeScenario.clockDate} ${activeScenario.clockTime}`,
        description: description.trim() || 'Saved local policy configuration preset.',
        productParams,
        productionPolicies: JSON.parse(JSON.stringify(activeScenario.productionPolicies)),
        materialParams,
        marketingLinks: JSON.parse(JSON.stringify(activeScenario.marketingLinks)),
      };
      setPolicyPresets((prev) => {
        const next = [preset, ...prev];
        try {
          localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      appendDecision('Session', `Saved policy preset "${preset.name}".`);
      pushNotification({
        severity: 'success',
        title: 'Policies Saved',
        message: `Configuration saved as "${preset.name}".`,
      });
    },
    [activeScenario, appendDecision, pushNotification]
  );

  const loadPolicyPreset = useCallback(
    (presetId: string) => {
      const preset = policyPresets.find((p) => p.id === presetId);
      if (!preset) return;
      updateActiveScenario((s) => ({
        ...s,
        products: s.products.map((p) => ({ ...p, ...preset.productParams[p.id] })),
        materials: s.materials.map((m) => ({ ...m, ...preset.materialParams[m.id] })),
        productionPolicies: JSON.parse(JSON.stringify(preset.productionPolicies)),
        marketingLinks: JSON.parse(JSON.stringify(preset.marketingLinks)),
        machines: s.machines.map((m) => ({
          ...m,
          dispatchPolicy: preset.productionPolicies.machinePolicies[m.workCenter].dispatchPolicy,
          woAcceptance: preset.productionPolicies.machinePolicies[m.workCenter].woAcceptance,
        })),
      }));
      appendDecision('Session', `Loaded saved policy preset "${preset.name}".`);
      pushNotification({
        severity: 'success',
        title: 'Policies Loaded',
        message: `Applied saved policy preset "${preset.name}".`,
      });
    },
    [policyPresets, updateActiveScenario, appendDecision, pushNotification]
  );

  const materialRedFlags = useMemo(
    () => getMaterialRedFlags(activeScenario.materials),
    [activeScenario.materials]
  );

  const orderRedFlags = useMemo(
    () => getOrderRedFlags(activeScenario.products, activeScenario.mpsOrders, activeScenario.clockDate),
    [activeScenario.products, activeScenario.mpsOrders, activeScenario.clockDate]
  );

  const value: MicssContextValue = {
    activeMode,
    setActiveMode,
    lastFunctionalView,
    activeSubScreen,
    setActiveSubScreen,
    navigateToViewScreen,
    viewTotalLoad,
    setViewTotalLoad,
    marketingViewGraph,
    setMarketingViewGraph,
    financeSummaryGraphs,
    setFinanceSummaryGraphs,
    selectedWorkOrder,
    setSelectedWorkOrder,
    openWorkOrderStatus,
    selectedProductId,
    setSelectedProductId,
    activeModal,
    setActiveModal,
    notifications,
    pushNotification,
    dismissNotification,
    simStatus,
    simSpeed,
    setSimSpeed,
    runSimulation,
    pauseSimulation,
    resetSimulation,
    stepSimulationDay,
    scenarios,
    activeScenario,
    selectScenario,
    createScenario,
    duplicateScenario,
    updateScenarioMeta,
    deleteScenario,
    updateProductParameters,
    updateMarketingLinks,
    updateProductionPolicies,
    releaseManualMpsOrder,
    updateMaterialParameters,
    placePurchaseOrder,
    setDefaultSupplierForMaterial,
    togglePnlAddedValue,
    resetPoliciesToScenarioBaseline,
    policyPresets,
    savePolicyPreset,
    loadPolicyPreset,
    decisionLog,
    materialRedFlags,
    orderRedFlags,
  };

  return <MicssContext.Provider value={value}>{children}</MicssContext.Provider>;
};

export function useMicss(): MicssContextValue {
  const ctx = useContext(MicssContext);
  if (!ctx) {
    throw new Error('useMicss must be used within MicssProvider');
  }
  return ctx;
}
