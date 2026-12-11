#!/usr/bin/env node
/**
 * WalletPulse CLI
 *
 * Usage:
 *   npm run check -- <WALLET_ADDRESS> [--html report.html] [--json] [--rpc <url>]
 *
 * Prints a text health summary to stdout; optionally writes a standalone
 * HTML report and/or the raw JSON snapshot.
 */
import { writeFile } from "node:fs/promises";
import { computeHealth, type WalletData } from "./health.js";
import { fetchWalletData } from "./rpc.js";
import { renderHtmlReport } from "./report.js";
import { tokenLabel } from "./tokens.js";

function fmtDate(unixSeconds: number | null): string {
  if (unixSeconds === null) return "—";
  return new Date(unixSeconds * 1000).toISOString().slice(0, 10);
}

function textSummary(data: WalletData): string {
  const h = computeHealth(data);
  const lines = [
    `🩺 WalletPulse — wallet health check`,
    `Address:        ${data.address}`,
    `Fetched:        ${data.fetchedAt}`,
    ``,
    `SOL balance:    ${data.solBalance.toLocaleString("en-US", { maximumFractionDigits: 6 })} SOL`,
    `Token accounts: ${data.tokenAccountCount} (${data.tokenHoldings.length} with a non-zero balance)`,
    `Recent tx:      ${data.recentTxCount} inspected · ${data.txLast30d} in the last 30 days · ${data.failedTxCount} failed`,
    `Activity window: ${fmtDate(data.oldestTxTime)} → ${fmtDate(data.newestTxTime)}`,
    ``,
    `Health score:   ${h.total.toFixed(1)} / 100 (grade ${h.grade})`,
    `  Balance      ${h.balance.toFixed(1)} / 30`,
    `  Diversity    ${h.diversity.toFixed(1)} / 20`,
    `  Activity     ${h.activity.toFixed(1)} / 30`,
    `  Reliability  ${h.reliability.toFixed(1)} / 20`,
  ];
  if (data.tokenHoldings.length) {
    lines.push(``, `Top token holdings:`);
    for (const t of data.tokenHoldings.slice(0, 5)) {
      lines.push(`  ${tokenLabel(t.mint)}  ${t.amount.toLocaleString("en-US", { maximumFractionDigits: 6 })}`);
    }
  }
  return lines.join("\n");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const wallet = args.find((a) => !a.startsWith("--"));
  if (!wallet) {
    console.error("Usage: npm run check -- <WALLET_ADDRESS> [--html report.html] [--json] [--rpc <url>]");
    process.exit(2);
  }
  const htmlIdx = args.indexOf("--html");
  const htmlPath = htmlIdx >= 0 ? args[htmlIdx + 1] : undefined;
  const rpcIdx = args.indexOf("--rpc");
  const rpcUrl = rpcIdx >= 0 ? args[rpcIdx + 1] : undefined;
  const asJson = args.includes("--json");

  let data: WalletData;
  try {
    data = await fetchWalletData(wallet, rpcUrl);
  } catch (err) {
    console.error(`Failed to fetch wallet data: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  console.log(asJson ? JSON.stringify({ data, health: computeHealth(data) }, null, 2) : textSummary(data));

  if (htmlPath) {
    await writeFile(htmlPath, renderHtmlReport(data), "utf8");
    console.error(`HTML report written to ${htmlPath}`);
  }
}

await main();
