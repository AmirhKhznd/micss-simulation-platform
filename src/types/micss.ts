export type ProductId = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type MaterialId = 'W1' | 'W2' | 'W3';
export type WorkCenterId = 'GT' | 'MA' | 'MB' | 'MC' | 'MD' | 'AS' | 'PK';
export type MachineStatus = 'Prod.' | 'Idle' | 'Setup' | 'Break';

export type FunctionalView = 'marketing' | 'production' | 'purchasing' | 'finance';
export type ModernWorkspaceView = 'simulation' | 'scenarios' | 'policies' | 'analytics';
export type AppMode = FunctionalView | ModernWorkspaceView;

export type FidelityTag = 'original' | 'inferred' | 'enhanced';

export type DispatchPolicy = 'FIFO' | 'Save setups' | 'Schedule' | 'EDD';
export type WoAcceptance = 'Complete WO' | 'Partial WO';
export type MaterialReleaseMode = 'Immediate release' | 'MRP' | 'Manual release';
export type PlanningFrequencyMode = 'Fixed interval' | 'Weekly';
export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
export type SimulationRunStatus = 'Pause' | 'Running' | 'Ended';

export interface ProductState {
  id: ProductId;
  name: string;
  wip: number;
  onTimePct: number;
  reputation: number;
  firmOrders: number;
  fg: number;
  qlt: number; // Quoted lead time (work days)
  price: number; // $/unit
  safetyStock: number;
  redLineTime: number; // work days
  materialCost: number; // Standard raw material consumption ($/unit)
  directLabor: number; // $/unit
  indirectCost: number; // $/unit
  avgLeadTimeHours: number;
  leadTimeStdDevHours: number;
  pureProcessingMinutes: number;
  avgMonthlyUnitsLastYear: number;
}

export interface MaterialState {
  id: MaterialId;
  name: string;
  onOrder: number;
  stock: number;
  maxLevel: number;
  orderLevel: number; // Reorder point
  redLineLevel: number;
  unitCostReference: number;
}

export interface MachineInstance {
  id: string;
  workCenter: WorkCenterId;
  machineIndex: number;
  status: MachineStatus;
  product: ProductId;
  step: string; // e.g., "J25"
  wo: string; // e.g., "W66" or ""
  left: number | null;
  setupTimeMinutes: number;
  dispatchPolicy: DispatchPolicy;
  woAcceptance: WoAcceptance;
}

export interface WorkCenterLoad {
  workCenter: WorkCenterId;
  committedMinutes: number; // Time to finish existing WO (Red bar)
  queuedMinutes: number; // Time to finish available work (Green bar)
}

export interface MachineUtilizationMonth {
  workCenter: WorkCenterId;
  december: { prod: number; setup: number; breakTime: number; idle: number };
  november: { prod: number; setup: number; breakTime: number; idle: number };
}

export interface MpsOrderLine {
  id: string;
  product: ProductId;
  qty: number;
  left: number;
  receivedDate: string; // MM/DD/YY
  dueDate: string; // MM/DD/YY
  wo: string; // e.g., "W62"
  released: boolean;
  isRedLine?: boolean;
}

export interface RoutingNode {
  jobId: string;
  workCenter: WorkCenterId;
  minutesPerUnit: number;
  branch: 'primary' | 'secondary' | 'merge';
  gridCol: number; // 1..9 (a..i)
  gridRow: number; // 1..6
  fidelity: FidelityTag;
}

export interface ProductRouting {
  product: ProductId;
  materials: MaterialId[];
  secondaryMaterial?: MaterialId;
  steps: RoutingNode[];
  fidelityNote?: string;
}

export interface WorkOrderStepProgress {
  jobId: string;
  workCenter: WorkCenterId;
  yetToProcess: number; // Upper-left
  unusedUpperRight: number; // Upper-right (explicitly unused in original MICSS)
  queuedAvailable: number; // Lower-left
  completed: number; // Lower-right
  isActiveHere: boolean;
}

export interface WorkOrderDiagramData {
  wo: string;
  product: ProductId;
  totalQty: number;
  materials: { id: MaterialId; gridRow: number; gridCol: number }[];
  steps: (RoutingNode & {
    yetToProcess: number;
    unusedUpperRight: number;
    queuedAvailable: number;
    completed: number;
    isActiveHere: boolean;
  })[];
}

export interface SupplierInfo {
  id: number;
  name: 'Abc' | 'Fast';
  shippingCharge: number;
  qltDays: number;
  avgActualLeadTimeDays: number;
  prices: Record<MaterialId, number>;
  isDefaultFor: Record<MaterialId, boolean>;
}

export interface VendorOpenOrder {
  id: string;
  material: MaterialId;
  supplier: 'Abc' | 'Fast';
  qty: number;
  orderDate: string;
  expectedDate: string;
  status: 'In Transit' | 'Scheduled' | 'Delayed';
}

export interface ContractItem {
  id: string;
  customer: string;
  product: ProductId;
  qtyPerDelivery: number;
  frequency: string;
  nextDeliveryDate: string;
  pricePerUnit: number;
}

export interface ProfitLossStatement {
  fromDate: string;
  toDate: string;
  withAddedValue: boolean;
  sales: number;
  rawMaterialsConsumed: number;
  directLabor: number;
  productionExpenses: number;
  depreciation: number;
  increaseInFgInv: number;
  increaseInWip: number;
  marketingAndSalesExpenses: number;
  managementAndGeneralExpenses: number;
  financeExpenses: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  A1: number;
  A2: number;
  B1: number;
  B2: number;
  C1: number;
  C2: number;
  Total: number;
}

export interface GeneralCompanyInfo {
  bankCreditLine: number;
  clientCreditLineDays: number;
  supplierCreditLineDays: number;
  buildingValue: number;
  machineValue: number;
  exponentialSmoothingFactor: number;
}

export interface ProductionPolicies {
  materialReleaseMode: MaterialReleaseMode;
  mrpLeadTimeDays: number;
  mrpWorkOrderForU1: boolean;
  machinePolicies: Record<WorkCenterId, { dispatchPolicy: DispatchPolicy; woAcceptance: WoAcceptance }>;
  planningFrequency: PlanningFrequencyMode;
  weeklyDay: DayOfWeek;
  fixedIntervalDays: number;
  minProductionBatch: number;
  redLineLevelPolicyEnabled: boolean;
  contractStartDaysBeforeShipment: number;
}

export interface MarketingLinksPolicy {
  autoSyncForecastWithMps: boolean;
  prioritizeSafetyStockReplenishment: boolean;
  shareRedLineAlertsWithFloor: boolean;
}

export interface PolicyPreset {
  id: string;
  name: string;
  createdAt: string;
  description: string;
  productParams: Record<ProductId, { qlt: number; price: number; safetyStock: number; redLineTime: number }>;
  productionPolicies: ProductionPolicies;
  materialParams: Record<MaterialId, { maxLevel: number; orderLevel: number; redLineLevel: number }>;
  marketingLinks: MarketingLinksPolicy;
}

export interface PolicyDecisionLog {
  id: string;
  timestamp: string;
  area: 'Marketing' | 'Production' | 'Purchasing' | 'Session';
  summary: string;
}

export interface SimulationScenario {
  id: string;
  name: string;
  fileTag: string;
  description: string;
  isBaseline: boolean;
  clockDate: string;
  clockTime: string;
  clockDay: string;
  sessionEndDate: string;
  reputation: number;
  cash: number;
  profitYtd: number;
  demandMultiplier: number;
  products: ProductState[];
  materials: MaterialState[];
  machines: MachineInstance[];
  workCenterLoads: WorkCenterLoad[];
  utilization: MachineUtilizationMonth[];
  mpsOrders: MpsOrderLine[];
  suppliers: SupplierInfo[];
  openVendorOrders: VendorOpenOrder[];
  contracts: ContractItem[];
  pnlLastYear: ProfitLossStatement;
  pnlCurrentYear: ProfitLossStatement;
  productionPolicies: ProductionPolicies;
  marketingLinks: MarketingLinksPolicy;
  generalInfo: GeneralCompanyInfo;
}

export interface NotificationItem {
  id: string;
  severity: 'info' | 'success' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: string;
}

export interface HelpTopic {
  id: string;
  title: string;
  category: 'Introduction' | 'Marketing' | 'Production' | 'Purchasing' | 'Finance' | 'Policies' | 'Session';
  summary: string;
  details: string[];
  indicators?: { term: string; meaning: string }[];
  policyConsequences?: string[];
  fidelityNote?: string;
}
