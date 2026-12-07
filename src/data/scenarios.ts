import { SimulationScenario } from '../types/micss';
import { BASELINE_SCENARIO } from './adv200Baseline';

function cloneScenario(
  base: SimulationScenario,
  overrides: Partial<SimulationScenario>
): SimulationScenario {
  return {
    ...JSON.parse(JSON.stringify(base)),
    ...overrides,
  };
}

export const INITIAL_SCENARIOS: SimulationScenario[] = [
  BASELINE_SCENARIO,
  cloneScenario(BASELINE_SCENARIO, {
    id: 'scenario-high-demand',
    name: 'High Demand Surge (Demo)',
    fileTag: 'demo-high-demand.mcb',
    isBaseline: false,
    description:
      'Demonstration scenario simulating a +35% seasonal surge in C1/C2 and B-series customer orders, stressing MB/PK capacity and W1 stock.',
    demandMultiplier: 1.35,
    reputation: 94,
    cash: -318200,
    profitYtd: 48200,
    products: BASELINE_SCENARIO.products.map((p) => ({
      ...p,
      firmOrders: Math.round(p.firmOrders * 1.38),
      wip: Math.round(p.wip * 1.25),
      fg: Math.max(8, Math.round(p.fg * 0.65)),
      onTimePct: p.id.startsWith('C') ? 89 : 96,
      reputation: p.id.startsWith('C') ? 92 : 97,
    })),
    workCenterLoads: BASELINE_SCENARIO.workCenterLoads.map((l) => ({
      ...l,
      committedMinutes: Math.round(l.committedMinutes * 1.4),
      queuedMinutes: Math.round(l.queuedMinutes * 1.32),
    })),
  }),
  cloneScenario(BASELINE_SCENARIO, {
    id: 'scenario-low-demand',
    name: 'Low Demand Contraction (Demo)',
    fileTag: 'demo-low-demand.mcb',
    isBaseline: false,
    description:
      'Demonstration scenario reflecting softer market orders (-30%) with elevated finished goods inventory and lower machine utilization.',
    demandMultiplier: 0.7,
    reputation: 100,
    cash: -142600,
    profitYtd: -18400,
    products: BASELINE_SCENARIO.products.map((p) => ({
      ...p,
      firmOrders: Math.round(p.firmOrders * 0.68),
      fg: Math.round(p.fg * 1.45),
    })),
    workCenterLoads: BASELINE_SCENARIO.workCenterLoads.map((l) => ({
      ...l,
      committedMinutes: Math.round(l.committedMinutes * 0.65),
      queuedMinutes: Math.round(l.queuedMinutes * 0.6),
    })),
  }),
  cloneScenario(BASELINE_SCENARIO, {
    id: 'scenario-capacity-constraint',
    name: 'Capacity Constraint at MB & AS (Demo)',
    fileTag: 'demo-capacity.mcb',
    isBaseline: false,
    description:
      'Demonstration scenario illustrating bottleneck buildup at Machining Center MB and Assembly AS under Complete WO and Save Set-ups policies.',
    demandMultiplier: 1.1,
    reputation: 88,
    cash: -294100,
    profitYtd: 19500,
    machines: BASELINE_SCENARIO.machines.map((m) =>
      m.workCenter === 'MC'
        ? { ...m, status: 'Break', wo: '', left: null }
        : m.workCenter === 'MA'
        ? { ...m, status: 'Setup', product: 'A2', step: 'J12', wo: 'W67', left: 6 }
        : m
    ),
    workCenterLoads: BASELINE_SCENARIO.workCenterLoads.map((l) =>
      l.workCenter === 'MB' || l.workCenter === 'AS'
        ? { ...l, committedMinutes: Math.round(l.committedMinutes * 1.65), queuedMinutes: Math.round(l.queuedMinutes * 1.75) }
        : l
    ),
  }),
  cloneScenario(BASELINE_SCENARIO, {
    id: 'scenario-material-shortage',
    name: 'Raw Material W1 Shortage (Demo)',
    fileTag: 'demo-shortage.mcb',
    isBaseline: false,
    description:
      'Demonstration scenario where Raw Material W1 drops below its Red Line Level (80 units), triggering material red flags and starving C1/C2 production.',
    demandMultiplier: 1.0,
    reputation: 91,
    cash: -275900,
    profitYtd: 12100,
    materials: BASELINE_SCENARIO.materials.map((m) =>
      m.id === 'W1' ? { ...m, stock: 62, onOrder: 3000 } : m
    ),
  }),
  cloneScenario(BASELINE_SCENARIO, {
    id: 'scenario-supplier-delay',
    name: 'Supplier Murphy Delay (+26 Days) (Demo)',
    fileTag: 'demo-murphy-delay.mcb',
    isBaseline: false,
    description:
      'Demonstration scenario reflecting Appendix B warning (p. 303) where Abc supplier deliveries slip up to 26 work days past QLT, requiring Fast supplier mitigation.',
    demandMultiplier: 1.05,
    reputation: 89,
    cash: -305400,
    profitYtd: 8900,
    materials: BASELINE_SCENARIO.materials.map((m) =>
      m.id === 'W1' ? { ...m, stock: 74, onOrder: 2160 } : m
    ),
    openVendorOrders: [
      {
        id: 'PO-1042',
        material: 'W1',
        supplier: 'Abc',
        qty: 2160,
        orderDate: '11/18/97',
        expectedDate: '02/27/98',
        status: 'Delayed',
      },
    ],
  }),
  cloneScenario(BASELINE_SCENARIO, {
    id: 'scenario-improved-delivery',
    name: 'TOC Improved Delivery Flow (Demo)',
    fileTag: 'demo-toc-flow.mcb',
    isBaseline: false,
    description:
      'Demonstration scenario configured with Partial WO acceptance, EDD dispatch, Red-line expediting, smaller batch size (40), and MRP material release.',
    demandMultiplier: 1.15,
    reputation: 99,
    cash: -92400,
    profitYtd: 142800,
    products: BASELINE_SCENARIO.products.map((p) => ({
      ...p,
      qlt: 25,
      safetyStock: 20,
      redLineTime: 5,
      wip: Math.max(24, Math.round(p.wip * 0.55)),
      fg: Math.round(p.fg * 1.15),
    })),
    productionPolicies: {
      ...BASELINE_SCENARIO.productionPolicies,
      materialReleaseMode: 'MRP',
      mrpLeadTimeDays: 5,
      minProductionBatch: 40,
      redLineLevelPolicyEnabled: true,
      machinePolicies: {
        GT: { dispatchPolicy: 'EDD', woAcceptance: 'Partial WO' },
        MA: { dispatchPolicy: 'EDD', woAcceptance: 'Partial WO' },
        MB: { dispatchPolicy: 'EDD', woAcceptance: 'Partial WO' },
        MC: { dispatchPolicy: 'EDD', woAcceptance: 'Partial WO' },
        MD: { dispatchPolicy: 'EDD', woAcceptance: 'Partial WO' },
        AS: { dispatchPolicy: 'EDD', woAcceptance: 'Partial WO' },
        PK: { dispatchPolicy: 'EDD', woAcceptance: 'Partial WO' },
      },
    },
  }),
];
