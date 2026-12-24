import test from "node:test";
import assert from "node:assert/strict";
import { calculateBreakEvenCvr, calculateProfitability } from "./logic.ts";

test("calculates contribution before ads and POAS from visible cost assumptions", () => {
  const result = calculateProfitability({
    grossRevenue: 12000,
    productCost: 5000,
    adSpend: 2000,
    sessions: 1000,
    orders: 100,
    canceledOrders: 5,
    returnedOrders: 4,
    canceledAndReturnedOrders: 2,
    vatRate: 0.2,
    commissionRate: 0.1,
    discountRate: 0.05,
    paymentRate: 0.02,
  });
  assert.equal(result.discountAmount, 600);
  assert.equal(result.collectedGrossRevenue, 11400);
  assert.equal(result.revenueExVat, 9500);
  assert.equal(result.commissionCost, 1140);
  assert.equal(result.paymentCost, 228);
  assert.equal(result.contributionBeforeAds, 3132);
  assert.equal(result.poas, 1.566);
  assert.equal(result.netOrders, 93);
  assert.equal(result.netCvr, 0.093);
});

test("does not double-subtract orders that are both canceled and returned", () => {
  const result = calculateProfitability({
    grossRevenue: 1000,
    productCost: 400,
    adSpend: 100,
    sessions: 100,
    orders: 10,
    canceledOrders: 2,
    returnedOrders: 3,
    canceledAndReturnedOrders: 2,
    vatRate: 0,
    commissionRate: 0,
    discountRate: 0,
    paymentRate: 0,
  });
  assert.equal(result.netOrders, 7);
});

test("returns no POAS when ad spend is zero", () => {
  const result = calculateProfitability({
    grossRevenue: 1000,
    productCost: 400,
    adSpend: 0,
    sessions: 100,
    orders: 10,
    canceledOrders: 0,
    returnedOrders: 0,
    canceledAndReturnedOrders: 0,
    vatRate: 0,
    commissionRate: 0,
    discountRate: 0,
    paymentRate: 0,
  });
  assert.equal(result.poas, null);
});

test("calculates required break-even CVR", () => {
  assert.deepEqual(
    calculateBreakEvenCvr({
      previousCvr: 0.02,
      previousUnitContribution: 100,
      newUnitContribution: 80,
    }),
    {
      reachable: true,
      requiredCvr: 0.025,
    },
  );
});

test("reports break-even as unreachable when new contribution is zero or negative", () => {
  assert.deepEqual(
    calculateBreakEvenCvr({
      previousCvr: 0.02,
      previousUnitContribution: 100,
      newUnitContribution: 0,
    }),
    {
      reachable: false,
      requiredCvr: null,
    },
  );
});

test("reports break-even as unreachable when required CVR exceeds 100%", () => {
  assert.deepEqual(
    calculateBreakEvenCvr({
      previousCvr: 0.2,
      previousUnitContribution: 100,
      newUnitContribution: 10,
    }),
    {
      reachable: false,
      requiredCvr: null,
    },
  );
});

test("rejects invalid rates and inconsistent order counts", () => {
  assert.throws(() =>
    calculateBreakEvenCvr({
      previousCvr: 1.2,
      previousUnitContribution: 10,
      newUnitContribution: 5,
    }),
  );
  assert.throws(() =>
    calculateProfitability({
      grossRevenue: 1000,
      productCost: 100,
      adSpend: 50,
      sessions: 100,
      orders: 10,
      canceledOrders: 5,
      returnedOrders: 4,
      canceledAndReturnedOrders: 5,
      vatRate: 0.2,
      commissionRate: 0.1,
      discountRate: 0.05,
      paymentRate: 0.02,
    }),
  );
});
