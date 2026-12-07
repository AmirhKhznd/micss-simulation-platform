import {
  MaterialState,
  MpsOrderLine,
  ProductId,
  ProductState,
  ProfitLossStatement,
  WorkCenterLoad,
} from '../types/micss';

/**
 * Theory of Constraints Throughput per unit:
 * Documented in Appendix B (page 306): "These values reflect the difference
 * between selling price and raw material cost alone."
 */
export function calculateProductThroughputPerUnit(product: ProductState): number {
  return Number((product.price - product.materialCost).toFixed(2));
}

/**
 * Standard Product Cost Analysis calculations (Figure B.30, page 307):
 * Total standard cost = materialCost + directLabor + indirectCost
 * Profit per product unit = price - totalStandardCost
 * Marginal profit percentage = (profitPerUnit / price) * 100
 */
export function calculateProductCostAnalysis(product: ProductState) {
  const totalStandardCost = Number(
    (product.materialCost + product.directLabor + product.indirectCost).toFixed(2)
  );
  const profitPerUnit = Number((product.price - totalStandardCost).toFixed(2));
  const marginalProfitPct =
    product.price > 0 ? Number(((profitPerUnit / product.price) * 100).toFixed(2)) : 0;

  return {
    salePrice: product.price,
    standardMaterialConsumption: product.materialCost,
    directLabor: product.directLabor,
    indirectCost: product.indirectCost,
    totalStandardCost,
    profitPerUnit,
    marginalProfitPct,
  };
}

/**
 * Profit & Loss Statement derived subtotals matching Figure B.28 (page 305):
 * Production cost = rawMaterialsConsumed + directLabor + productionExpenses + depreciation
 * Cost of goods sold adjustment = productionCost - increaseInFgInv - increaseInWip (when withAddedValue)
 * Gross profit = sales - cogsAdjusted
 * Profit before finance = grossProfit - marketingAndSalesExpenses - managementAndGeneralExpenses
 * Net profit = profitBeforeFinance - financeExpenses
 */
export function calculatePnlTotals(pnl: ProfitLossStatement) {
  const productionCost =
    pnl.rawMaterialsConsumed + pnl.directLabor + pnl.productionExpenses + pnl.depreciation;
  const inventoryAdjustment = pnl.withAddedValue
    ? pnl.increaseInFgInv + pnl.increaseInWip
    : 0;
  const cogs = productionCost - inventoryAdjustment;
  const grossProfit = pnl.sales - cogs;
  const profitBeforeFinance =
    grossProfit - pnl.marketingAndSalesExpenses - pnl.managementAndGeneralExpenses;
  const profitBeforeTaxes = profitBeforeFinance - pnl.financeExpenses;
  const netProfit = profitBeforeTaxes;

  return {
    productionCost,
    cogs,
    grossProfit,
    profitBeforeFinance,
    profitBeforeTaxes,
    netProfit,
  };
}

/**
 * Standard EVA interpretation (explicitly labeled as standard financial interpretation
 * because Appendix B identifies EVA Measurement as a menu item without detailing the formula).
 * EVA = NOPAT - (Invested Capital * WACC)
 */
export function calculateStandardEva(
  netOperatingProfit: number,
  buildingValue: number,
  machineValue: number,
  workingCapital: number,
  costOfCapitalRate = 0.1
) {
  const investedCapital = Math.max(0, buildingValue + machineValue + workingCapital);
  const capitalCharge = Math.round(investedCapital * costOfCapitalRate);
  const eva = Math.round(netOperatingProfit - capitalCharge);
  return {
    investedCapital,
    costOfCapitalRate,
    capitalCharge,
    eva,
  };
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const clamped = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  return `${hours}:${mins.toString().padStart(2, '0')}`;
}

export function formatCurrency(amount: number, decimals = 0): string {
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return isNegative ? `-$${formatted}` : `$${formatted}`;
}

/**
 * Checks whether any raw material stock is at or below its Red Line Level (page 304).
 */
export function getMaterialRedFlags(materials: MaterialState[]): MaterialState[] {
  return materials.filter((m) => m.stock <= m.redLineLevel);
}

/**
 * Checks whether any product has a red-line warning active based on Red Line Time > 0
 * and firm orders exceeding finished goods near due dates (page 285 & 298).
 */
export function getOrderRedFlags(
  products: ProductState[],
  mpsOrders: MpsOrderLine[],
  currentDateStr: string
): ProductId[] {
  const currentMs = parseUsDate(currentDateStr);
  const flagged = new Set<ProductId>();

  for (const product of products) {
    if (product.redLineTime <= 0) continue;
    if (product.fg >= product.firmOrders) continue;
    const productOrders = mpsOrders.filter((o) => o.product === product.id && o.left > 0);
    for (const order of productOrders) {
      const dueMs = parseUsDate(order.dueDate);
      const calDays = Math.ceil((dueMs - currentMs) / (1000 * 60 * 60 * 24));
      const workDaysApprox = Math.round((calDays * 5) / 7);
      if (workDaysApprox <= product.redLineTime) {
        flagged.add(product.id);
      }
    }
  }
  return Array.from(flagged);
}

export function parseUsDate(mmddyy: string): number {
  const [m, d, y] = mmddyy.split('/').map(Number);
  const fullYear = y >= 90 ? 1900 + y : 2000 + y;
  return Date.UTC(fullYear, (m || 1) - 1, d || 1);
}

export function formatUsDate(ms: number): { date: string; day: string } {
  const dt = new Date(ms);
  const m = (dt.getUTCMonth() + 1).toString().padStart(2, '0');
  const d = dt.getUTCDate().toString().padStart(2, '0');
  const y = dt.getUTCFullYear().toString().slice(-2);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return {
    date: `${m}/${d}/${y}`,
    day: days[dt.getUTCDay()],
  };
}

/**
 * Validates Marketing Product Parameters input values.
 */
export function validateProductParameters(params: {
  qlt: number;
  price: number;
  safetyStock: number;
  redLineTime: number;
}): string | null {
  if (!Number.isFinite(params.qlt) || params.qlt < 1 || params.qlt > 120) {
    return 'Quoted Lead Time must be between 1 and 120 work days.';
  }
  if (!Number.isFinite(params.price) || params.price <= 0 || params.price > 5000) {
    return 'Price per unit must be between $1 and $5,000.';
  }
  if (!Number.isFinite(params.safetyStock) || params.safetyStock < 0 || params.safetyStock > 2000) {
    return 'Safety Stock must be between 0 and 2,000 units.';
  }
  if (!Number.isFinite(params.redLineTime) || params.redLineTime < 0 || params.redLineTime > 90) {
    return 'Red Line Time must be between 0 and 90 work days.';
  }
  return null;
}

/**
 * Validates Purchasing Material Parameters (Figure B.27).
 */
export function validateMaterialParameters(params: {
  maxLevel: number;
  orderLevel: number;
  redLineLevel: number;
}): string | null {
  if (!Number.isFinite(params.maxLevel) || params.maxLevel <= 0) {
    return 'Maximum Stock Level must be greater than 0.';
  }
  if (!Number.isFinite(params.orderLevel) || params.orderLevel < 0 || params.orderLevel > params.maxLevel) {
    return 'Reorder Point (Order Level) must be between 0 and Max Level.';
  }
  if (!Number.isFinite(params.redLineLevel) || params.redLineLevel < 0 || params.redLineLevel > params.maxLevel) {
    return 'Red Line Level must be between 0 and Max Level.';
  }
  return null;
}

/**
 * Advances the demonstration simulation clock by 1 work day (8 hours)
 * and updates illustrative frontend metrics coherently.
 */
export function advanceDemoSimulationDay(params: {
  clockDate: string;
  sessionEndDate: string;
  products: ProductState[];
  materials: MaterialState[];
  loads: WorkCenterLoad[];
  cash: number;
  profitYtd: number;
  reputation: number;
  demandMultiplier: number;
  tickSeed: number;
}) {
  const currentMs = parseUsDate(params.clockDate);
  const endMs = parseUsDate(params.sessionEndDate);
  let nextMs = currentMs + 24 * 60 * 60 * 1000;
  // Advance past weekend to next workday (Mon-Fri)
  while (new Date(nextMs).getUTCDay() === 0 || new Date(nextMs).getUTCDay() === 6) {
    nextMs += 24 * 60 * 60 * 1000;
  }

  const ended = nextMs >= endMs;
  const clampedMs = ended ? endMs : nextMs;
  const formatted = formatUsDate(clampedMs);

  let revenueDelta = 0;
  let materialConsumeUnits = 0;

  const nextProducts = params.products.map((p, idx) => {
    const completedBatch = Math.min(p.wip, 4 + ((params.tickSeed + idx) % 5));
    const availableFg = p.fg + completedBatch;
    const shipped = Math.min(availableFg, Math.min(p.firmOrders, 3 + ((params.tickSeed + idx) % 4)));
    const newOrders = Math.round((2 + ((params.tickSeed + idx * 2) % 4)) * params.demandMultiplier);

    revenueDelta += shipped * p.price;
    materialConsumeUnits += completedBatch;

    return {
      ...p,
      wip: Math.max(0, p.wip - completedBatch + (p.firmOrders > availableFg ? 3 : 0)),
      fg: Math.max(0, availableFg - shipped),
      firmOrders: Math.max(0, p.firmOrders - shipped + newOrders),
    };
  });

  const nextMaterials = params.materials.map((m, idx) => {
    const consumed = Math.max(4, Math.round(materialConsumeUnits * (idx === 0 ? 0.4 : 0.6)));
    const nextStock = Math.max(0, m.stock - consumed);
    let nextOnOrder = m.onOrder;
    // Auto-replenish if below reorder point and nothing on order
    if (nextStock < m.orderLevel && nextOnOrder === 0) {
      nextOnOrder = Math.max(0, m.maxLevel - nextStock);
    }
    return {
      ...m,
      stock: nextStock,
      onOrder: nextOnOrder,
    };
  });

  const nextLoads = params.loads.map((l, idx) => ({
    ...l,
    queuedMinutes: Math.max(
      120,
      l.queuedMinutes + ((params.tickSeed + idx) % 2 === 0 ? -45 : 35)
    ),
  }));

  const dailyOperatingCost = 5800;
  const nextCash = Math.round(params.cash + revenueDelta - dailyOperatingCost);
  const nextProfit = Math.round(params.profitYtd + revenueDelta * 0.22 - dailyOperatingCost * 0.45);

  return {
    clockDate: formatted.date,
    clockDay: formatted.day,
    clockTime: '08:00',
    ended,
    products: nextProducts,
    materials: nextMaterials,
    loads: nextLoads,
    cash: nextCash,
    profitYtd: nextProfit,
    reputation: params.reputation,
  };
}
