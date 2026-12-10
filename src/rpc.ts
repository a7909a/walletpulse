/**
 * Data fetching for WalletPulse — read-only calls to a public Solana
 * mainnet RPC via @solana/kit. No keys, no paid APIs, nothing signed.
 */
import { address, createSolanaRpc } from "@solana/kit";
import type { TokenHolding, WalletData } from "./health.js";

const LAMPORTS_PER_SOL = 1_000_000_000n;

const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const TOKEN_2022_PROGRAM = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const SIGNATURE_LIMIT = 50;
const DAY_SECONDS = 86_400;

interface RawTokenAccount {
  account: {
    data: {
      parsed?: {
        info?: {
          mint?: string;
          tokenAmount?: { amount?: string; decimals?: number; uiAmount?: number | null };
        };
      };
    };
  };
}

export async function fetchWalletData(
  wallet: string,
  rpcUrl = "https://api.mainnet-beta.solana.com",
): Promise<WalletData> {
  const owner = address(wallet); // throws on a malformed address
  const rpc = createSolanaRpc(rpcUrl);

  const balancePromise = rpc.getBalance(owner).send();

  const tokenPromises = [TOKEN_PROGRAM, TOKEN_2022_PROGRAM].map((programId) =>
    rpc
      .getTokenAccountsByOwner(owner, { programId: address(programId) }, { encoding: "jsonParsed" })
      .send(),
  );

  const signaturesPromise = rpc
    .getSignaturesForAddress(owner, { limit: SIGNATURE_LIMIT })
    .send();

  const [balance, tokenResults, signatures] = await Promise.all([
    balancePromise,
    Promise.all(tokenPromises),
    signaturesPromise,
  ]);

  let tokenAccountCount = 0;
  const holdings: TokenHolding[] = [];
  for (const result of tokenResults) {
    const accounts = result.value as unknown as RawTokenAccount[];
    tokenAccountCount += accounts.length;
    for (const entry of accounts) {
      const info = entry.account.data.parsed?.info;
      const tokenAmount = info?.tokenAmount;
      if (!info?.mint || !tokenAmount) continue;
      const uiAmount =
        tokenAmount.uiAmount ??
        (tokenAmount.amount && tokenAmount.decimals !== undefined
          ? Number(tokenAmount.amount) / 10 ** tokenAmount.decimals
          : 0);
      if (uiAmount > 0) {
        holdings.push({
          mint: info.mint,
          amount: uiAmount,
          decimals: tokenAmount.decimals ?? 0,
        });
      }
    }
  }
  holdings.sort((a, b) => b.amount - a.amount);

  const nowSeconds = Math.floor(Date.now() / 1000);
  const times = signatures
    .map((s) => (s.blockTime === null || s.blockTime === undefined ? null : Number(s.blockTime)))
    .filter((t): t is number => t !== null);

  return {
    address: wallet,
    solBalance: Number(balance.value / LAMPORTS_PER_SOL) + Number(balance.value % LAMPORTS_PER_SOL) / 1e9,
    tokenAccountCount,
    tokenHoldings: holdings,
    recentTxCount: signatures.length,
    txLast30d: times.filter((t) => nowSeconds - t <= 30 * DAY_SECONDS).length,
    failedTxCount: signatures.filter((s) => s.err !== null).length,
    newestTxTime: times.length ? Math.max(...times) : null,
    oldestTxTime: times.length ? Math.min(...times) : null,
    fetchedAt: new Date().toISOString(),
  };
}
