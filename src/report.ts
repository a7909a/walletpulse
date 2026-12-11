/**
 * Standalone HTML report for WalletPulse — a single self-contained page
 * (inline CSS, no external assets) that can be opened in any browser.
 */
import { computeHealth, type WalletData } from "./health.js";
import { tokenSymbol } from "./tokens.js";

function esc(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fmtDate(unixSeconds: number | null): string {
  if (unixSeconds === null) return "—";
  return new Date(unixSeconds * 1000).toISOString().slice(0, 10);
}

function bar(label: string, value: number, max: number): string {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return `<div class="bar-row">
    <span class="bar-label">${esc(label)}</span>
    <span class="bar-track"><span class="bar-fill" style="width:${pct.toFixed(1)}%"></span></span>
    <span class="bar-value">${value.toFixed(1)} / ${max}</span>
  </div>`;
}

export function renderHtmlReport(data: WalletData): string {
  const health = computeHealth(data);
  const MAX_ROWS = 50;
  const shown = data.tokenHoldings.slice(0, MAX_ROWS);
  const holdingsRows = shown.length
    ? shown
        .map(
          (h) =>
            `<tr><td>${tokenSymbol(h.mint) ? `<strong>${esc(tokenSymbol(h.mint)!)}</strong> ` : ""}<span class="mono muted">${esc(h.mint)}</span></td><td>${h.amount.toLocaleString("en-US", { maximumFractionDigits: 6 })}</td></tr>`,
        )
        .join("\n") +
      (data.tokenHoldings.length > MAX_ROWS
        ? `\n<tr><td colspan="2" class="muted">…and ${data.tokenHoldings.length - MAX_ROWS} more holdings (showing top ${MAX_ROWS} by amount).</td></tr>`
        : "")
    : `<tr><td colspan="2">No non-zero token balances found.</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>WalletPulse report — ${esc(data.address)}</title>
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; margin: 2rem auto; max-width: 760px; padding: 0 1rem; color: #1a1a2e; background: #f7f7fb; }
  h1 { font-size: 1.4rem; margin-bottom: 0.2rem; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.85em; word-break: break-all; }
  .card { background: #fff; border: 1px solid #e2e2ef; border-radius: 12px; padding: 1.2rem 1.4rem; margin: 1rem 0; }
  .score { font-size: 2.6rem; font-weight: 700; }
  .grade { display: inline-block; background: #9945ff; color: #fff; border-radius: 8px; padding: 0.1rem 0.6rem; font-weight: 700; margin-left: 0.5rem; vertical-align: middle; }
  .bar-row { display: flex; align-items: center; gap: 0.6rem; margin: 0.45rem 0; }
  .bar-label { width: 110px; font-size: 0.9rem; }
  .bar-track { flex: 1; background: #ececf5; border-radius: 6px; height: 12px; overflow: hidden; }
  .bar-fill { display: block; height: 100%; background: linear-gradient(90deg, #9945ff, #14f195); }
  .bar-value { width: 90px; text-align: right; font-size: 0.9rem; }
  table { border-collapse: collapse; width: 100%; }
  td, th { border-bottom: 1px solid #eee; padding: 0.4rem 0.3rem; text-align: left; font-size: 0.92rem; }
  .muted { color: #666; font-size: 0.85rem; }
  dl { display: grid; grid-template-columns: 200px 1fr; row-gap: 0.35rem; }
  dt { color: #555; } dd { margin: 0; }
</style>
</head>
<body>
  <h1>🩺 WalletPulse — wallet health report</h1>
  <p class="mono">${esc(data.address)}</p>
  <p class="muted">Fetched ${esc(data.fetchedAt)} from Solana mainnet public RPC. Read-only; no keys involved.</p>

  <div class="card">
    <span class="score">${health.total.toFixed(1)}</span><span class="grade">${health.grade}</span>
    <span class="muted"> / 100 — simple heuristic score, not a financial rating</span>
    ${bar("Balance", health.balance, 30)}
    ${bar("Diversity", health.diversity, 20)}
    ${bar("Activity", health.activity, 30)}
    ${bar("Reliability", health.reliability, 20)}
  </div>

  <div class="card">
    <h2>Snapshot</h2>
    <dl>
      <dt>SOL balance</dt><dd>${data.solBalance.toLocaleString("en-US", { maximumFractionDigits: 6 })} SOL</dd>
      <dt>Token accounts</dt><dd>${data.tokenAccountCount}</dd>
      <dt>Transactions inspected</dt><dd>${data.recentTxCount} most recent</dd>
      <dt>Transactions in last 30 days</dt><dd>${data.txLast30d}</dd>
      <dt>Failed transactions</dt><dd>${data.failedTxCount}</dd>
      <dt>Activity window</dt><dd>${fmtDate(data.oldestTxTime)} → ${fmtDate(data.newestTxTime)}</dd>
    </dl>
  </div>

  <div class="card">
    <h2>Token holdings (non-zero)</h2>
    <table>
      <tr><th>Token</th><th>Amount</th></tr>
      ${holdingsRows}
    </table>
  </div>

  <p class="muted">Score formula: Balance 30·SOL/(SOL+2); Diversity 2 pts per token account (max 20);
  Activity 1.5 pts per tx in the last 30 days (max 30); Reliability = share of recent tx that did not error (max 20).
  Built with WalletPulse for the Superteam Vietnam Winter Challenge.</p>
</body>
</html>
`;
}
