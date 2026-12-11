/**
 * Friendly labels for well-known Solana mints.
 *
 * A tiny built-in map for major tokens so reports read "USDC" instead of a
 * raw mint address. Deliberately small and hand-checked: an unknown mint is
 * shown shortened, never guessed — a wrong symbol is worse than no symbol.
 * Symbols are display labels only; the full mint stays in the report.
 */
const KNOWN_TOKENS: Readonly<Record<string, string>> = {
  So11111111111111111111111111111111111111112: "wSOL",
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: "USDC",
  Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: "USDT",
  mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So: "mSOL",
  J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn: "JitoSOL",
  bSo13r4TkiE4KumL71LsHTPpL2euBYLFx6h9HP3piy1: "bSOL",
  JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: "JUP",
  HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3: "PYTH",
  "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R": "RAY",
  orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE: "ORCA",
  DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263: "BONK",
  EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm: "WIF",
  "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr": "POPCAT",
  MEW1gQWJ3nEXg2QgERiKu7FAFj79PHvQVREQUzScPP5: "MEW",
  hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux: "HNT",
};

/** Symbol for a known mint, or null when the mint is not in the map. */
export function tokenSymbol(mint: string): string | null {
  return KNOWN_TOKENS[mint] ?? null;
}

/** Shortened mint for display: first 4 + … + last 4 characters. */
export function shortMint(mint: string): string {
  return mint.length > 10 ? `${mint.slice(0, 4)}…${mint.slice(-4)}` : mint;
}

/**
 * One-line label: "USDC (EPjF…Dt1v)" for known mints,
 * just the shortened mint for unknown ones.
 */
export function tokenLabel(mint: string): string {
  const symbol = tokenSymbol(mint);
  return symbol ? `${symbol} (${shortMint(mint)})` : shortMint(mint);
}
