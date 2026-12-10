/**
 * WalletPulse health scoring — pure logic, no network access.
 *
 * The score is a simple, transparent heuristic (0–100). It is NOT a
 * financial rating and says nothing about whether a wallet is "good"
 * or "safe" — it only summarises observable on-chain activity.
 *
 * Breakdown (documented in README.md):
 *  - Balance       0–30  smooth curve: 30 * sol / (sol + 2)
 *  - Diversity     0–20  2 points per token account, capped at 10+ accounts
 *  - Activity      0–30  1.5 points per transaction in the last 30 days, capped at 20+ tx
 *  - Reliability   0–20  share of recent transactions that did not error
 */

export interface TokenHolding {
  mint: string;
  /** UI amount (already adjusted for decimals). */
  amount: number;
  decimals: number;
}

export interface WalletData {
  address: string;
  /** Native SOL balance, in SOL (not lamports). */
  solBalance: number;
  /** Number of token accounts owned (both SPL Token and Token-2022). */
  tokenAccountCount: number;
  /** Non-zero token holdings found in those accounts. */
  tokenHoldings: TokenHolding[];
  /** How many recent signatures were inspected. */
  recentTxCount: number;
  /** Of the inspected signatures, how many fall in the last 30 days. */
  txLast30d: number;
  /** Of the inspected signatures, how many errored on-chain. */
  failedTxCount: number;
  /** Unix seconds of the newest inspected transaction, if any. */
  newestTxTime: number | null;
  /** Unix seconds of the oldest inspected transaction, if any. */
  oldestTxTime: number | null;
  /** ISO timestamp of when this snapshot was fetched. */
  fetchedAt: string;
}

export interface HealthBreakdown {
  balance: number;
  diversity: number;
  activity: number;
  reliability: number;
  total: number;
  grade: "A" | "B" | "C" | "D" | "F";
}

const round1 = (n: number): number => Math.round(n * 10) / 10;

export function gradeFor(total: number): HealthBreakdown["grade"] {
  if (total >= 80) return "A";
  if (total >= 65) return "B";
  if (total >= 50) return "C";
  if (total >= 35) return "D";
  return "F";
}

export function computeHealth(data: WalletData): HealthBreakdown {
  const balance = round1(30 * (data.solBalance / (data.solBalance + 2)));
  const diversity = round1(Math.min(20, 2 * data.tokenAccountCount));
  const activity = round1(Math.min(30, 1.5 * data.txLast30d));
  const reliability =
    data.recentTxCount === 0
      ? 0
      : round1(20 * ((data.recentTxCount - data.failedTxCount) / data.recentTxCount));
  const total = round1(balance + diversity + activity + reliability);
  return { balance, diversity, activity, reliability, total, grade: gradeFor(total) };
}
