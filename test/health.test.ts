import assert from "node:assert/strict";
import { test } from "node:test";
import { computeHealth, gradeFor, type WalletData } from "../src/health.js";

function base(overrides: Partial<WalletData>): WalletData {
  return {
    address: "Test111111111111111111111111111111111111111",
    solBalance: 0,
    tokenAccountCount: 0,
    tokenHoldings: [],
    recentTxCount: 0,
    txLast30d: 0,
    failedTxCount: 0,
    newestTxTime: null,
    oldestTxTime: null,
    fetchedAt: "2026-12-08T00:00:00.000Z",
    ...overrides,
  };
}

test("empty wallet scores 0 and grades F", () => {
  const h = computeHealth(base({}));
  assert.equal(h.total, 0);
  assert.equal(h.grade, "F");
});

test("balance component follows 30 * sol / (sol + 2)", () => {
  assert.equal(computeHealth(base({ solBalance: 2 })).balance, 15);
  assert.equal(computeHealth(base({ solBalance: 0 })).balance, 0);
});

test("diversity caps at 20 points (10+ token accounts)", () => {
  assert.equal(computeHealth(base({ tokenAccountCount: 3 })).diversity, 6);
  assert.equal(computeHealth(base({ tokenAccountCount: 25 })).diversity, 20);
});

test("activity caps at 30 points (20+ tx in 30 days)", () => {
  assert.equal(computeHealth(base({ txLast30d: 10 })).activity, 15);
  assert.equal(computeHealth(base({ txLast30d: 40 })).activity, 30);
});

test("reliability reflects the failed share of recent tx", () => {
  const h = computeHealth(base({ recentTxCount: 10, failedTxCount: 2 }));
  assert.equal(h.reliability, 16);
});

test("a rich, active, reliable wallet grades A", () => {
  const h = computeHealth(
    base({ solBalance: 50, tokenAccountCount: 12, txLast30d: 30, recentTxCount: 50, failedTxCount: 0 }),
  );
  assert.equal(h.grade, "A");
  assert.ok(h.total >= 80);
});

test("grade boundaries", () => {
  assert.equal(gradeFor(80), "A");
  assert.equal(gradeFor(65), "B");
  assert.equal(gradeFor(50), "C");
  assert.equal(gradeFor(35), "D");
  assert.equal(gradeFor(34.9), "F");
});
