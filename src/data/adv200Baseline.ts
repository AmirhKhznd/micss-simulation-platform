import {
  ContractItem,
  GeneralCompanyInfo,
  MachineInstance,
  MachineUtilizationMonth,
  MarketingLinksPolicy,
  MaterialState,
  MonthlyRevenuePoint,
  MpsOrderLine,
  ProductId,
  ProductRouting,
  ProductState,
  ProductionPolicies,
  ProfitLossStatement,
  SimulationScenario,
  SupplierInfo,
  VendorOpenOrder,
  WorkCenterId,
  WorkCenterLoad,
  WorkOrderDiagramData,
} from '../types/micss';

// Exact product state from Figure B.1 (page 278), Figure B.5 (page 284),
// Figure B.30 (page 307), Figure B.31 (page 307), and page 290.
export const BASELINE_PRODUCTS: ProductState[] = [
  {
    id: 'A1',
    name: 'Product A1',
    wip: 0,
    onTimePct: 100,
    reputation: 100,
    firmOrders: 99,
    fg: 136,
    qlt: 35,
    price: 350,
    safetyStock: 0,
    redLineTime: 0,
    materialCost: 110.04, // Fig B.30 exact
    directLabor: 64.53, // Fig B.30 exact
    indirectCost: 125.9, // Fig B.30 exact
    avgLeadTimeHours: 163, // Page 290 exact
    leadTimeStdDevHours: 28.4, // Illustrative
    pureProcessingMinutes: 92, // Sum of Fig B.12 A1 steps: 10+5+15+9+10+10+13+20
    avgMonthlyUnitsLastYear: 112,
  },
  {
    id: 'A2',
    name: 'Product A2',
    wip: 120,
    onTimePct: 100,
    reputation: 100,
    firmOrders: 103,
    fg: 88,
    qlt: 35,
    price: 400,
    safetyStock: 0,
    redLineTime: 0,
    materialCost: 230.08, // Exact from Price 400 - Throughput 169.92 (Fig B.31)
    directLabor: 58.2,
    indirectCost: 94.4,
    avgLeadTimeHours: 148,
    leadTimeStdDevHours: 24.1,
    pureProcessingMinutes: 66, // Sum of Fig B.12 A2 steps: 7+10+5+4+7+7+10+16
    avgMonthlyUnitsLastYear: 94,
  },
  {
    id: 'B1',
    name: 'Product B1',
    wip: 240,
    onTimePct: 100,
    reputation: 100,
    firmOrders: 222,
    fg: 49,
    qlt: 35,
    price: 275,
    safetyStock: 0,
    redLineTime: 0,
    materialCost: 110.04, // Exact from Price 275 - Throughput 164.96 (Fig B.31)
    directLabor: 52.1,
    indirectCost: 88.5,
    avgLeadTimeHours: 175,
    leadTimeStdDevHours: 31.2,
    pureProcessingMinutes: 84,
    avgMonthlyUnitsLastYear: 138,
  },
  {
    id: 'B2',
    name: 'Product B2',
    wip: 147,
    onTimePct: 100,
    reputation: 100,
    firmOrders: 195,
    fg: 48,
    qlt: 35,
    price: 325,
    safetyStock: 0,
    redLineTime: 0,
    materialCost: 110.04, // Exact from Price 325 - Throughput 214.96 (Fig B.31)
    directLabor: 54.8,
    indirectCost: 96.3,
    avgLeadTimeHours: 169,
    leadTimeStdDevHours: 26.8,
    pureProcessingMinutes: 88,
    avgMonthlyUnitsLastYear: 118,
  },
  {
    id: 'C1',
    name: 'Product C1',
    wip: 120,
    onTimePct: 100,
    reputation: 100,
    firmOrders: 120,
    fg: 26,
    qlt: 30,
    price: 350,
    safetyStock: 0,
    redLineTime: 0,
    materialCost: 190.06, // Exact from Price 350 - Throughput 159.94 (Fig B.31)
    directLabor: 61.4,
    indirectCost: 104.2,
    avgLeadTimeHours: 134,
    leadTimeStdDevHours: 22.5,
    pureProcessingMinutes: 76,
    avgMonthlyUnitsLastYear: 78,
  },
  {
    id: 'C2',
    name: 'Product C2',
    wip: 120,
    onTimePct: 100,
    reputation: 100,
    firmOrders: 145,
    fg: 57,
    qlt: 30,
    price: 400,
    safetyStock: 0,
    redLineTime: 0,
    materialCost: 190.06, // Exact from Price 400 - Throughput 209.94 (Fig B.31)
    directLabor: 63.1,
    indirectCost: 110.5,
    avgLeadTimeHours: 139,
    leadTimeStdDevHours: 23.9,
    pureProcessingMinutes: 80,
    avgMonthlyUnitsLastYear: 74,
  },
];

// Exact raw material levels from Figure B.21 (page 300) and Figure B.27 (page 304)
export const BASELINE_MATERIALS: MaterialState[] = [
  { id: 'W1', name: 'Raw Material W1', onOrder: 2160, stock: 1400, maxLevel: 5000, orderLevel: 3000, redLineLevel: 80, unitCostReference: 60 },
  { id: 'W2', name: 'Raw Material W2', onOrder: 0, stock: 3320, maxLevel: 5000, orderLevel: 3000, redLineLevel: 80, unitCostReference: 70 },
  { id: 'W3', name: 'Raw Material W3', onOrder: 0, stock: 4040, maxLevel: 5000, orderLevel: 3000, redLineLevel: 80, unitCostReference: 40 },
];

// Exact 8 machines + 1 assembly operation from Figure B.7 (page 287)
export const BASELINE_MACHINES: MachineInstance[] = [
  { id: 'GT-1', workCenter: 'GT', machineIndex: 1, status: 'Prod.', product: 'B1', step: 'J25', wo: 'W66', left: 59, setupTimeMinutes: 90, dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
  { id: 'GT-2', workCenter: 'GT', machineIndex: 2, status: 'Prod.', product: 'B1', step: 'J23', wo: 'W66', left: 23, setupTimeMinutes: 90, dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
  { id: 'MA-1', workCenter: 'MA', machineIndex: 1, status: 'Idle', product: 'B1', step: 'J22', wo: '', left: null, setupTimeMinutes: 120, dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
  { id: 'MB-1', workCenter: 'MB', machineIndex: 1, status: 'Prod.', product: 'C2', step: 'J42', wo: 'W65', left: 9, setupTimeMinutes: 45, dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
  { id: 'MC-1', workCenter: 'MC', machineIndex: 1, status: 'Idle', product: 'C1', step: 'J36', wo: '', left: null, setupTimeMinutes: 90, dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
  { id: 'MD-1', workCenter: 'MD', machineIndex: 1, status: 'Idle', product: 'B1', step: 'J19', wo: '', left: null, setupTimeMinutes: 60, dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
  { id: 'AS-1', workCenter: 'AS', machineIndex: 1, status: 'Prod.', product: 'B2', step: 'J27', wo: 'W62', left: 25, setupTimeMinutes: 0, dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
  { id: 'PK-1', workCenter: 'PK', machineIndex: 1, status: 'Idle', product: 'A1', step: 'J1', wo: '', left: null, setupTimeMinutes: 30, dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
  { id: 'PK-2', workCenter: 'PK', machineIndex: 2, status: 'Idle', product: 'A1', step: 'J1', wo: '', left: null, setupTimeMinutes: 30, dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
];

// Exact hours:minutes from Figure B.20 (page 299)
export const BASELINE_WORK_CENTER_LOADS: WorkCenterLoad[] = [
  { workCenter: 'GT', committedMinutes: 29 * 60 + 59, queuedMinutes: 29 * 60 + 59 }, // 29:59 vs 29:59
  { workCenter: 'MA', committedMinutes: 40 * 60 + 0, queuedMinutes: 14 * 60 + 33 }, // 40:00 vs 14:33
  { workCenter: 'MB', committedMinutes: 48 * 60 + 48, queuedMinutes: 40 * 60 + 3 }, // 48:48 vs 40:03
  { workCenter: 'MC', committedMinutes: 46 * 60 + 30, queuedMinutes: 20 * 60 + 0 }, // 46:30 vs 20:00
  { workCenter: 'MD', committedMinutes: 75 * 60 + 0, queuedMinutes: 11 * 60 + 10 }, // 75:00 vs 11:10
  { workCenter: 'AS', committedMinutes: 74 * 60 + 15, queuedMinutes: 30 * 60 + 15 }, // 74:15 vs 30:15
  { workCenter: 'PK', committedMinutes: 111 * 60 + 30, queuedMinutes: 30 * 60 + 35 }, // 111:30 vs 30:35
];

// Exact rolling 2-month utilization table from Figure B.9 (page 289)
export const BASELINE_UTILIZATION: MachineUtilizationMonth[] = [
  { workCenter: 'GT', december: { prod: 57.4, setup: 4.5, breakTime: 6.9, idle: 31.3 }, november: { prod: 45.3, setup: 3.8, breakTime: 4.5, idle: 46.4 } },
  { workCenter: 'MA', december: { prod: 18.7, setup: 3.3, breakTime: 2.8, idle: 75.3 }, november: { prod: 28.1, setup: 3.8, breakTime: 3.2, idle: 64.9 } },
  { workCenter: 'MB', december: { prod: 71.3, setup: 2.4, breakTime: 4.8, idle: 21.4 }, november: { prod: 64.7, setup: 1.9, breakTime: 4.7, idle: 28.8 } },
  { workCenter: 'MC', december: { prod: 31.6, setup: 3.3, breakTime: 3.0, idle: 62.2 }, november: { prod: 38.4, setup: 4.8, breakTime: 4.8, idle: 53.0 } },
  { workCenter: 'MD', december: { prod: 36.5, setup: 2.2, breakTime: 3.7, idle: 57.6 }, november: { prod: 44.5, setup: 3.1, breakTime: 4.8, idle: 47.6 } },
  { workCenter: 'AS', december: { prod: 41.2, setup: 0.0, breakTime: 3.8, idle: 55.0 }, november: { prod: 40.1, setup: 0.0, breakTime: 3.8, idle: 56.1 } },
  { workCenter: 'PK', december: { prod: 42.2, setup: 1.1, breakTime: 5.7, idle: 51.0 }, november: { prod: 38.9, setup: 0.9, breakTime: 4.2, idle: 56.0 } },
];

// Exact Master Production Schedule rows from Figure B.11 (page 291)
export const BASELINE_MPS_ORDERS: MpsOrderLine[] = [
  { id: 'MPS-01', product: 'B2', qty: 16, left: 16, receivedDate: '11/26/97', dueDate: '01/13/98', wo: 'W62', released: true },
  { id: 'MPS-02', product: 'B2', qty: 15, left: 15, receivedDate: '11/27/97', dueDate: '01/14/98', wo: 'W62', released: true },
  { id: 'MPS-03', product: 'B1', qty: 9, left: 9, receivedDate: '12/01/97', dueDate: '01/16/98', wo: 'W63', released: true },
  { id: 'MPS-04', product: 'B2', qty: 89, left: 89, receivedDate: '12/01/97', dueDate: '01/16/98', wo: 'W62', released: true },
  { id: 'MPS-05', product: 'B1', qty: 111, left: 111, receivedDate: '12/01/97', dueDate: '01/16/98', wo: 'W63', released: true },
  { id: 'MPS-06', product: 'C1', qty: 6, left: 6, receivedDate: '12/05/97', dueDate: '01/15/98', wo: 'W64', released: true },
  { id: 'MPS-07', product: 'C2', qty: 6, left: 6, receivedDate: '12/05/97', dueDate: '01/15/98', wo: 'W65', released: true },
  { id: 'MPS-08', product: 'C1', qty: 114, left: 114, receivedDate: '12/08/97', dueDate: '01/16/98', wo: 'W64', released: true },
  { id: 'MPS-09', product: 'C2', qty: 114, left: 114, receivedDate: '12/08/97', dueDate: '01/16/98', wo: 'W65', released: true },
  { id: 'MPS-10', product: 'B1', qty: 5, left: 5, receivedDate: '12/24/97', dueDate: '02/10/98', wo: 'W66', released: true },
  { id: 'MPS-11', product: 'B1', qty: 15, left: 15, receivedDate: '12/25/97', dueDate: '02/11/98', wo: 'W66', released: true },
  { id: 'MPS-12', product: 'A2', qty: 6, left: 6, receivedDate: '12/26/97', dueDate: '02/12/98', wo: 'W67', released: false },
  { id: 'MPS-13', product: 'B1', qty: 10, left: 10, receivedDate: '12/29/97', dueDate: '02/13/98', wo: 'W66', released: true },
];

// Exact Suppliers table from Figure B.23 (page 302) & Figure B.25 (page 303)
export const BASELINE_SUPPLIERS: SupplierInfo[] = [
  {
    id: 1,
    name: 'Abc',
    shippingCharge: 50,
    qltDays: 44,
    avgActualLeadTimeDays: 48.05,
    prices: { W1: 60, W2: 70, W3: 40 },
    isDefaultFor: { W1: true, W2: true, W3: true },
  },
  {
    id: 2,
    name: 'Fast',
    shippingCharge: 25,
    qltDays: 3,
    avgActualLeadTimeDays: 0.0, // Never ordered yet in adv200.mcb (page 301)
    prices: { W1: 65, W2: 75, W3: 44 },
    isDefaultFor: { W1: false, W2: false, W3: false },
  },
];

export const BASELINE_OPEN_VENDOR_ORDERS: VendorOpenOrder[] = [
  {
    id: 'PO-1042',
    material: 'W1',
    supplier: 'Abc',
    qty: 2160,
    orderDate: '11/18/97',
    expectedDate: '01/23/98',
    status: 'In Transit',
  },
];

// Exact Last Year P&L Statement from Figure B.28 (page 305)
export const BASELINE_PNL_LAST_YEAR: ProfitLossStatement = {
  fromDate: '01/01/97',
  toDate: '12/31/97',
  withAddedValue: true,
  sales: 2349475,
  rawMaterialsConsumed: 1064400,
  directLabor: 480000,
  productionExpenses: 120000,
  depreciation: 307726,
  increaseInFgInv: -116665,
  increaseInWip: 145292,
  marketingAndSalesExpenses: 144000,
  managementAndGeneralExpenses: 360000,
  financeExpenses: 157975,
};

// Beginning of 01/01/98 current year YTD P&L (Profit $0 on 01/01/98 per Figure B.1)
export const BASELINE_PNL_CURRENT_YEAR: ProfitLossStatement = {
  fromDate: '01/01/98',
  toDate: '01/01/98',
  withAddedValue: true,
  sales: 0,
  rawMaterialsConsumed: 0,
  directLabor: 0,
  productionExpenses: 0,
  depreciation: 0,
  increaseInFgInv: 0,
  increaseInWip: 0,
  marketingAndSalesExpenses: 0,
  managementAndGeneralExpenses: 0,
  financeExpenses: 0,
};

// Exact General Information from Figure B.33 (page 309)
export const BASELINE_GENERAL_INFO: GeneralCompanyInfo = {
  bankCreditLine: 1000000,
  clientCreditLineDays: 30,
  supplierCreditLineDays: 20,
  buildingValue: 1833917,
  machineValue: 885894,
  exponentialSmoothingFactor: 0.5,
};

export const BASELINE_PRODUCTION_POLICIES: ProductionPolicies = {
  materialReleaseMode: 'Immediate release', // Page 299 confirms Immediate release active
  mrpLeadTimeDays: 5, // Figure B.15
  mrpWorkOrderForU1: false,
  machinePolicies: {
    GT: { dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
    MA: { dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
    MB: { dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
    MC: { dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
    MD: { dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
    AS: { dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
    PK: { dispatchPolicy: 'Save setups', woAcceptance: 'Complete WO' },
  },
  planningFrequency: 'Fixed interval',
  weeklyDay: 'Monday',
  fixedIntervalDays: 2, // Figure B.19
  minProductionBatch: 120, // Figure B.18 & B.19
  redLineLevelPolicyEnabled: false,
  contractStartDaysBeforeShipment: 44, // Page 298
};

export const BASELINE_MARKETING_LINKS: MarketingLinksPolicy = {
  autoSyncForecastWithMps: true,
  prioritizeSafetyStockReplenishment: false,
  shareRedLineAlertsWithFloor: true,
};

// Monthly Revenue Curve matching Figure B.3 (page 283) total = $2,349,475
// Notice "C" products have seasonal peak June–September as noted on page 282!
export const HISTORICAL_MONTHLY_REVENUE: MonthlyRevenuePoint[] = [
  { month: 'Jan', A1: 42000, A2: 40000, B1: 43000, B2: 41000, C1: 28000, C2: 31000, Total: 225000 },
  { month: 'Feb', A1: 37500, A2: 35000, B1: 38000, B2: 36500, C1: 21500, C2: 23500, Total: 192000 },
  { month: 'Mar', A1: 31000, A2: 28000, B1: 32000, B2: 29000, C1: 15500, C2: 16500, Total: 152000 },
  { month: 'Apr', A1: 34000, A2: 31000, B1: 33500, B2: 32000, C1: 16500, C2: 18000, Total: 165000 },
  { month: 'May', A1: 36500, A2: 34000, B1: 35500, B2: 34500, C1: 19000, C2: 20500, Total: 180000 },
  { month: 'Jun', A1: 38000, A2: 35000, B1: 37000, B2: 36000, C1: 36000, C2: 38000, Total: 220000 },
  { month: 'Jul', A1: 39500, A2: 36500, B1: 38500, B2: 37000, C1: 46000, C2: 48500, Total: 246000 },
  { month: 'Aug', A1: 36000, A2: 33000, B1: 35000, B2: 34000, C1: 37500, C2: 39500, Total: 215000 },
  { month: 'Sep', A1: 34000, A2: 31500, B1: 33000, B2: 32000, C1: 23000, C2: 24500, Total: 178000 },
  { month: 'Oct', A1: 35500, A2: 33000, B1: 34500, B2: 33500, C1: 18500, C2: 20000, Total: 175000 },
  { month: 'Nov', A1: 40500, A2: 37500, B1: 39000, B2: 38000, C1: 22000, C2: 24000, Total: 201000 },
  { month: 'Dec', A1: 40125, A2: 37350, B1: 39000, B2: 38000, C1: 22000, C2: 24000, Total: 200475 },
];

// Routing definitions:
// A1 & A2: exact from Figure B.12 (page 292)
// B2: exact topology from Figure B.10 (page 290)
// B1, C1, C2: known job steps from Figure B.7 (J25/J23/J22/J19 for B1, J36 MC for C1, J42 MB for C2)
// with remaining steps explicitly marked 'inferred' because Figure B.12 scroll only shows A1 & A2.
export const PRODUCT_ROUTINGS: Record<ProductId, ProductRouting> = {
  A1: {
    product: 'A1',
    materials: ['W2', 'W3'],
    steps: [
      { jobId: 'J5', workCenter: 'GT', minutesPerUnit: 10, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'original' },
      { jobId: 'J4', workCenter: 'MA', minutesPerUnit: 5, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'original' },
      { jobId: 'J3', workCenter: 'MB', minutesPerUnit: 15, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'original' },
      { jobId: 'J8', workCenter: 'GT', minutesPerUnit: 9, branch: 'secondary', gridCol: 2, gridRow: 2, fidelity: 'original' },
      { jobId: 'J7', workCenter: 'MC', minutesPerUnit: 10, branch: 'secondary', gridCol: 3, gridRow: 2, fidelity: 'original' },
      { jobId: 'J6', workCenter: 'MB', minutesPerUnit: 10, branch: 'secondary', gridCol: 4, gridRow: 2, fidelity: 'original' },
      { jobId: 'J2', workCenter: 'AS', minutesPerUnit: 13, branch: 'merge', gridCol: 5, gridRow: 3, fidelity: 'original' },
      { jobId: 'J1', workCenter: 'PK', minutesPerUnit: 20, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'original' },
    ],
  },
  A2: {
    product: 'A2',
    materials: ['W1', 'W2', 'W3'],
    steps: [
      { jobId: 'J13', workCenter: 'GT', minutesPerUnit: 7, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'original' },
      { jobId: 'J12', workCenter: 'MA', minutesPerUnit: 10, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'original' },
      { jobId: 'J11', workCenter: 'MD', minutesPerUnit: 5, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'original' },
      { jobId: 'J16', workCenter: 'GT', minutesPerUnit: 4, branch: 'secondary', gridCol: 2, gridRow: 2, fidelity: 'original' },
      { jobId: 'J15', workCenter: 'MC', minutesPerUnit: 7, branch: 'secondary', gridCol: 3, gridRow: 2, fidelity: 'original' },
      { jobId: 'J14', workCenter: 'MD', minutesPerUnit: 7, branch: 'secondary', gridCol: 4, gridRow: 2, fidelity: 'original' },
      { jobId: 'J10', workCenter: 'AS', minutesPerUnit: 10, branch: 'merge', gridCol: 5, gridRow: 3, fidelity: 'original' },
      { jobId: 'J9', workCenter: 'PK', minutesPerUnit: 16, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'original' },
    ],
  },
  B1: {
    product: 'B1',
    materials: ['W2', 'W3'],
    fidelityNote: 'J25 (GT), J23 (GT), J22 (MA), and J19 (MD) are confirmed in Figure B.7; intermediate timing and remaining steps are inferred from the J17–J25 sequence.',
    steps: [
      { jobId: 'J25', workCenter: 'GT', minutesPerUnit: 8, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'original' },
      { jobId: 'J22', workCenter: 'MA', minutesPerUnit: 10, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'original' },
      { jobId: 'J21', workCenter: 'MB', minutesPerUnit: 12, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'inferred' },
      { jobId: 'J19', workCenter: 'MD', minutesPerUnit: 9, branch: 'primary', gridCol: 5, gridRow: 4, fidelity: 'original' },
      { jobId: 'J23', workCenter: 'GT', minutesPerUnit: 7, branch: 'secondary', gridCol: 2, gridRow: 2, fidelity: 'original' },
      { jobId: 'J20', workCenter: 'MC', minutesPerUnit: 11, branch: 'secondary', gridCol: 3, gridRow: 2, fidelity: 'inferred' },
      { jobId: 'J18', workCenter: 'AS', minutesPerUnit: 12, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'inferred' },
      { jobId: 'J17', workCenter: 'PK', minutesPerUnit: 15, branch: 'merge', gridCol: 7, gridRow: 3, fidelity: 'inferred' },
    ],
  },
  B2: {
    product: 'B2',
    materials: ['W3', 'W2'],
    fidelityNote: 'Operation sequence W3→J32(GT)→J31(MA)→J30(MB)→J29(MC)→J28(MD) and W2→J33(GT) merging at J27(AS)→J26(PK) is directly confirmed in Figure B.10; per-unit minutes are illustrative.',
    steps: [
      { jobId: 'J32', workCenter: 'GT', minutesPerUnit: 8, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'original' },
      { jobId: 'J31', workCenter: 'MA', minutesPerUnit: 9, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'original' },
      { jobId: 'J30', workCenter: 'MB', minutesPerUnit: 14, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'original' },
      { jobId: 'J29', workCenter: 'MC', minutesPerUnit: 10, branch: 'primary', gridCol: 5, gridRow: 4, fidelity: 'original' },
      { jobId: 'J28', workCenter: 'MD', minutesPerUnit: 11, branch: 'primary', gridCol: 6, gridRow: 4, fidelity: 'original' },
      { jobId: 'J33', workCenter: 'GT', minutesPerUnit: 6, branch: 'secondary', gridCol: 2, gridRow: 2, fidelity: 'original' },
      { jobId: 'J27', workCenter: 'AS', minutesPerUnit: 14, branch: 'merge', gridCol: 7, gridRow: 3, fidelity: 'original' },
      { jobId: 'J26', workCenter: 'PK', minutesPerUnit: 16, branch: 'merge', gridCol: 8, gridRow: 3, fidelity: 'original' },
    ],
  },
  C1: {
    product: 'C1',
    materials: ['W1', 'W3'],
    fidelityNote: 'J36 (MC) is confirmed in Figure B.7; remaining steps in the C1 routing diagram were below the Figure B.12 scroll frame and are marked as inferred.',
    steps: [
      { jobId: 'J38', workCenter: 'GT', minutesPerUnit: 7, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'inferred' },
      { jobId: 'J37', workCenter: 'MB', minutesPerUnit: 11, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'inferred' },
      { jobId: 'J36', workCenter: 'MC', minutesPerUnit: 12, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'original' },
      { jobId: 'J35', workCenter: 'AS', minutesPerUnit: 18, branch: 'merge', gridCol: 5, gridRow: 3, fidelity: 'inferred' },
      { jobId: 'J34', workCenter: 'PK', minutesPerUnit: 16, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'inferred' },
    ],
  },
  C2: {
    product: 'C2',
    materials: ['W1', 'W2'],
    fidelityNote: 'J42 (MB) is confirmed in Figure B.7; remaining steps in the C2 routing diagram were below the Figure B.12 scroll frame and are marked as inferred.',
    steps: [
      { jobId: 'J44', workCenter: 'GT', minutesPerUnit: 8, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'inferred' },
      { jobId: 'J43', workCenter: 'MA', minutesPerUnit: 10, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'inferred' },
      { jobId: 'J42', workCenter: 'MB', minutesPerUnit: 14, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'original' },
      { jobId: 'J41', workCenter: 'MD', minutesPerUnit: 12, branch: 'primary', gridCol: 5, gridRow: 4, fidelity: 'inferred' },
      { jobId: 'J40', workCenter: 'AS', minutesPerUnit: 16, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'inferred' },
      { jobId: 'J39', workCenter: 'PK', minutesPerUnit: 18, branch: 'merge', gridCol: 7, gridRow: 3, fidelity: 'inferred' },
    ],
  },
};

// Exact Work Order Status Diagram for W62 (Figure B.10, page 290) plus coherent diagrams for W63..W67
export const WORK_ORDER_DIAGRAMS: Record<string, WorkOrderDiagramData> = {
  W62: {
    wo: 'W62',
    product: 'B2',
    totalQty: 120,
    materials: [
      { id: 'W3', gridRow: 4, gridCol: 1 },
      { id: 'W2', gridRow: 2, gridCol: 1 },
    ],
    steps: [
      { jobId: 'J32', workCenter: 'GT', minutesPerUnit: 8, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'original', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J31', workCenter: 'MA', minutesPerUnit: 9, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'original', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J30', workCenter: 'MB', minutesPerUnit: 14, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'original', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J29', workCenter: 'MC', minutesPerUnit: 10, branch: 'primary', gridCol: 5, gridRow: 4, fidelity: 'original', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J28', workCenter: 'MD', minutesPerUnit: 11, branch: 'primary', gridCol: 6, gridRow: 4, fidelity: 'original', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J33', workCenter: 'GT', minutesPerUnit: 6, branch: 'secondary', gridCol: 2, gridRow: 2, fidelity: 'original', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J27', workCenter: 'AS', minutesPerUnit: 14, branch: 'merge', gridCol: 7, gridRow: 3, fidelity: 'original', yetToProcess: 25, unusedUpperRight: 0, queuedAvailable: 25, completed: 95, isActiveHere: true },
      { jobId: 'J26', workCenter: 'PK', minutesPerUnit: 16, branch: 'merge', gridCol: 8, gridRow: 3, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 95, completed: 0, isActiveHere: false },
    ],
  },
  W63: {
    wo: 'W63',
    product: 'B1',
    totalQty: 120,
    materials: [
      { id: 'W2', gridRow: 4, gridCol: 1 },
      { id: 'W3', gridRow: 2, gridCol: 1 },
    ],
    steps: [
      { jobId: 'J25', workCenter: 'GT', minutesPerUnit: 8, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'original', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J22', workCenter: 'MA', minutesPerUnit: 10, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'original', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J21', workCenter: 'MB', minutesPerUnit: 12, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'inferred', yetToProcess: 40, unusedUpperRight: 0, queuedAvailable: 40, completed: 80, isActiveHere: true },
      { jobId: 'J19', workCenter: 'MD', minutesPerUnit: 9, branch: 'primary', gridCol: 5, gridRow: 4, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 80, completed: 0, isActiveHere: false },
      { jobId: 'J23', workCenter: 'GT', minutesPerUnit: 7, branch: 'secondary', gridCol: 2, gridRow: 2, fidelity: 'original', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J20', workCenter: 'MC', minutesPerUnit: 11, branch: 'secondary', gridCol: 3, gridRow: 2, fidelity: 'inferred', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J18', workCenter: 'AS', minutesPerUnit: 12, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J17', workCenter: 'PK', minutesPerUnit: 15, branch: 'merge', gridCol: 7, gridRow: 3, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
    ],
  },
  W64: {
    wo: 'W64',
    product: 'C1',
    totalQty: 120,
    materials: [{ id: 'W1', gridRow: 4, gridCol: 1 }],
    steps: [
      { jobId: 'J38', workCenter: 'GT', minutesPerUnit: 7, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'inferred', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J37', workCenter: 'MB', minutesPerUnit: 11, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'inferred', yetToProcess: 35, unusedUpperRight: 0, queuedAvailable: 35, completed: 85, isActiveHere: true },
      { jobId: 'J36', workCenter: 'MC', minutesPerUnit: 12, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 85, completed: 0, isActiveHere: false },
      { jobId: 'J35', workCenter: 'AS', minutesPerUnit: 18, branch: 'merge', gridCol: 5, gridRow: 3, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J34', workCenter: 'PK', minutesPerUnit: 16, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
    ],
  },
  W65: {
    wo: 'W65',
    product: 'C2',
    totalQty: 120,
    materials: [{ id: 'W1', gridRow: 4, gridCol: 1 }],
    steps: [
      { jobId: 'J44', workCenter: 'GT', minutesPerUnit: 8, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'inferred', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J43', workCenter: 'MA', minutesPerUnit: 10, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'inferred', yetToProcess: 0, unusedUpperRight: 0, queuedAvailable: 0, completed: 120, isActiveHere: false },
      { jobId: 'J42', workCenter: 'MB', minutesPerUnit: 14, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'original', yetToProcess: 9, unusedUpperRight: 0, queuedAvailable: 9, completed: 111, isActiveHere: true },
      { jobId: 'J41', workCenter: 'MD', minutesPerUnit: 12, branch: 'primary', gridCol: 5, gridRow: 4, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 111, completed: 0, isActiveHere: false },
      { jobId: 'J40', workCenter: 'AS', minutesPerUnit: 16, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J39', workCenter: 'PK', minutesPerUnit: 18, branch: 'merge', gridCol: 7, gridRow: 3, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
    ],
  },
  W66: {
    wo: 'W66',
    product: 'B1',
    totalQty: 120,
    materials: [
      { id: 'W2', gridRow: 4, gridCol: 1 },
      { id: 'W3', gridRow: 2, gridCol: 1 },
    ],
    steps: [
      { jobId: 'J25', workCenter: 'GT', minutesPerUnit: 8, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'original', yetToProcess: 59, unusedUpperRight: 0, queuedAvailable: 59, completed: 61, isActiveHere: true },
      { jobId: 'J22', workCenter: 'MA', minutesPerUnit: 10, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 61, completed: 0, isActiveHere: false },
      { jobId: 'J21', workCenter: 'MB', minutesPerUnit: 12, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J19', workCenter: 'MD', minutesPerUnit: 9, branch: 'primary', gridCol: 5, gridRow: 4, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J23', workCenter: 'GT', minutesPerUnit: 7, branch: 'secondary', gridCol: 2, gridRow: 2, fidelity: 'original', yetToProcess: 23, unusedUpperRight: 0, queuedAvailable: 23, completed: 97, isActiveHere: true },
      { jobId: 'J20', workCenter: 'MC', minutesPerUnit: 11, branch: 'secondary', gridCol: 3, gridRow: 2, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 97, completed: 0, isActiveHere: false },
      { jobId: 'J18', workCenter: 'AS', minutesPerUnit: 12, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J17', workCenter: 'PK', minutesPerUnit: 15, branch: 'merge', gridCol: 7, gridRow: 3, fidelity: 'inferred', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
    ],
  },
  W67: {
    wo: 'W67',
    product: 'A2',
    totalQty: 120,
    materials: [
      { id: 'W1', gridRow: 4, gridCol: 1 },
      { id: 'W3', gridRow: 2, gridCol: 1 },
    ],
    steps: [
      { jobId: 'J13', workCenter: 'GT', minutesPerUnit: 7, branch: 'primary', gridCol: 2, gridRow: 4, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J12', workCenter: 'MA', minutesPerUnit: 10, branch: 'primary', gridCol: 3, gridRow: 4, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J11', workCenter: 'MD', minutesPerUnit: 5, branch: 'primary', gridCol: 4, gridRow: 4, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J16', workCenter: 'GT', minutesPerUnit: 4, branch: 'secondary', gridCol: 2, gridRow: 2, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J15', workCenter: 'MC', minutesPerUnit: 7, branch: 'secondary', gridCol: 3, gridRow: 2, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J14', workCenter: 'MD', minutesPerUnit: 7, branch: 'secondary', gridCol: 4, gridRow: 2, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J10', workCenter: 'AS', minutesPerUnit: 10, branch: 'merge', gridCol: 5, gridRow: 3, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
      { jobId: 'J9', workCenter: 'PK', minutesPerUnit: 16, branch: 'merge', gridCol: 6, gridRow: 3, fidelity: 'original', yetToProcess: 120, unusedUpperRight: 0, queuedAvailable: 0, completed: 0, isActiveHere: false },
    ],
  },
};

export const WORK_CENTER_META: Record<
  WorkCenterId,
  { name: string; role: string; machineCount: number; defaultSetupMinutes: number }
> = {
  GT: { name: 'GT — Gating Operation', role: 'Initial material gating & cutting', machineCount: 2, defaultSetupMinutes: 90 },
  MA: { name: 'MA — Machining Center A', role: 'Primary machining & milling', machineCount: 1, defaultSetupMinutes: 120 },
  MB: { name: 'MB — Machining Center B', role: 'Precision finishing & turning', machineCount: 1, defaultSetupMinutes: 45 },
  MC: { name: 'MC — Machining Center C', role: 'Secondary component machining', machineCount: 1, defaultSetupMinutes: 90 },
  MD: { name: 'MD — Machining Center D', role: 'Surface grinding & de-burring', machineCount: 1, defaultSetupMinutes: 60 },
  AS: { name: 'AS — Assembly Operation', role: 'Sub-assembly convergence station', machineCount: 1, defaultSetupMinutes: 0 },
  PK: { name: 'PK — Packaging', role: 'Final inspection & packaging', machineCount: 2, defaultSetupMinutes: 30 },
};

export const MATERIAL_CONSUMPTION_HISTORY = [
  { month: 'Jul', W1: 480, W2: 690, W3: 720 },
  { month: 'Aug', W1: 450, W2: 640, W3: 680 },
  { month: 'Sep', W1: 410, W2: 600, W3: 640 },
  { month: 'Oct', W1: 390, W2: 580, W3: 620 },
  { month: 'Nov', W1: 440, W2: 650, W3: 695 },
  { month: 'Dec', W1: 470, W2: 675, W3: 710 },
];

export const BASELINE_SCENARIO: SimulationScenario = {
  id: 'scenario-adv200-baseline',
  name: 'ADV200 Baseline (adv200.mcb)',
  fileTag: 'adv200.mcb',
  description: 'Documented Appendix B walking-tour state on 01/01/98 08:00 Thursday. Save Set-ups & Complete WO active, Immediate Release, 120-unit minimum batching, Abc primary supplier, no long-term contracts.',
  isBaseline: true,
  clockDate: '01/01/98',
  clockTime: '08:00',
  clockDay: 'Thursday',
  sessionEndDate: '01/01/99',
  reputation: 100,
  cash: -235448,
  profitYtd: 0,
  demandMultiplier: 1.0,
  products: BASELINE_PRODUCTS,
  materials: BASELINE_MATERIALS,
  machines: BASELINE_MACHINES,
  workCenterLoads: BASELINE_WORK_CENTER_LOADS,
  utilization: BASELINE_UTILIZATION,
  mpsOrders: BASELINE_MPS_ORDERS,
  suppliers: BASELINE_SUPPLIERS,
  openVendorOrders: BASELINE_OPEN_VENDOR_ORDERS,
  contracts: [] as ContractItem[],
  pnlLastYear: BASELINE_PNL_LAST_YEAR,
  pnlCurrentYear: BASELINE_PNL_CURRENT_YEAR,
  productionPolicies: BASELINE_PRODUCTION_POLICIES,
  marketingLinks: BASELINE_MARKETING_LINKS,
  generalInfo: BASELINE_GENERAL_INFO,
};
