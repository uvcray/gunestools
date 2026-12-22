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
    productCost: 400