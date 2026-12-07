import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProductThroughputPerUnit,
  calculateProductCostAnalysis,
  calculatePnlTotals,
  formatMinutesToHHMM,
  formatCurrency,
  getMaterialRedFlags,
  validateProductParameters,
  validateMaterialParameters,
  advanceDemoSimulationDay,
} from './calculations';
import {
  BASELINE_PRODUCTS,
  BASELINE_PNL_LAST_YEAR,
  BASELINE_MATERIALS,
  BASELINE_WORK_CENTER_LOADS,
} from '../data/adv200Baseline';

test('Products Throughput Summary matches Figure B.31 exact values (Price - Material)', () => {
  const expected: Record<string, number> = {
    A1: 239.96,
    A2: 169.92,
    B1: 164.96,
    B2: 214.96,
    C1: 159.94,
    C2: 209.94,
  };

  for (const product of BASELINE_PRODUCTS) {
    assert.equal(calculateProductThroughputPerUnit(product), expected[product.id]);
  }
});

test('Product Cost Analysis for A1 matches Figure B.30 exact figures', () => {
  const a1 = BASELINE_PRODUCTS.find((p) => p.id === 'A1')!;
  const analysis = calculateProductCostAnalysis(a1);
  assert.equal(analysis.salePrice, 350);
  assert.equal(analysis.standardMaterialConsumption, 110.04);
  assert.equal(analysis.directLabor, 64.53);
  assert.equal(analysis.indirectCost, 125.9);
  assert.equal(analysis.totalStandardCost, 300.47); // 110.04 + 64.53 + 125.90
  assert.equal(analysis.profitPerUnit, 49.53);
});

test('Last Year P&L Statement matches Figure B.28 totals', () => {
  const totals = calculatePnlTotals(BASELINE_PNL_LAST_YEAR);
  assert.equal(totals.productionCost, 1972126);
  assert.equal(totals.grossProfit, 405976);
  assert.equal(totals.profitBeforeFinance, -98024);
  assert.equal(totals.netProfit, -255999);
});

test('Time and currency formatting produce exact MICSS strings', () => {
  assert.equal(formatMinutesToHHMM(75 * 60), '75:00');
  assert.equal(formatMinutesToHHMM(11 * 60 + 10), '11:10');
  assert.equal(formatCurrency(-235448), '-$235,448');
  assert.equal(formatCurrency(2349475), '$2,349,475');
});

test('Material red flag triggers at or below redLineLevel', () => {
  assert.equal(getMaterialRedFlags(BASELINE_MATERIALS).length, 0);
  const lowW1 = BASELINE_MATERIALS.map((m) => (m.id === 'W1' ? { ...m, stock: 74 } : m));
  const flags = getMaterialRedFlags(lowW1);
  assert.equal(flags.length, 1);
  assert.equal(flags[0].id, 'W1');
});

test('Parameter validation rejects out-of-range inputs', () => {
  assert.ok(validateProductParameters({ qlt: 0, price: 350, safetyStock: 0, redLineTime: 0 }));
  assert.ok(validateProductParameters({ qlt: 35, price: -10, safetyStock: 0, redLineTime: 0 }));
  assert.equal(validateProductParameters({ qlt: 35, price: 350, safetyStock: 10, redLineTime: 5 }), null);

  assert.ok(validateMaterialParameters({ maxLevel: 1000, orderLevel: 1500, redLineLevel: 80 }));
  assert.equal(validateMaterialParameters({ maxLevel: 5000, orderLevel: 3000, redLineLevel: 80 }), null);
});

test('Demo simulation step advances clock past Thursday 01/01/98 to Friday 01/02/98', () => {
  const next = advanceDemoSimulationDay({
    clockDate: '01/01/98',
    sessionEndDate: '01/01/99',
    products: BASELINE_PRODUCTS,
    materials: BASELINE_MATERIALS,
    loads: BASELINE_WORK_CENTER_LOADS,
    cash: -235448,
    profitYtd: 0,
    reputation: 100,
    demandMultiplier: 1.0,
    tickSeed: 1,
  });
  assert.equal(next.clockDate, '01/02/98');
  assert.equal(next.clockDay, 'Friday');
  assert.equal(next.ended, false);
});
