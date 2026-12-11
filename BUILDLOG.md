# WalletPulse — Build Log

An honest, dated record of what was actually built and verified, in the
order it happened. This log feeds the Winter Challenge "Race Updates"
videos — entries are written when the work is done, never backdated.

## 2026-12-08 — Project kickoff & MVP

**Context.** Chose the project for the Superteam Vietnam Winter Challenge
"Race Updates" track: a small, real Solana developer tool that can grow
in weekly increments. Picked a wallet health-check tool because it is
demonstrable on screen, needs no Rust/Anchor toolchain (pure TypeScript
on `@solana/kit`), uses only the free public mainnet RPC, and involves no
keys or funds.

**Done today**
- Scaffolded the project: `package.json` (MIT, Node ≥ 20), strict
  TypeScript config, `@solana/kit` + `tsx` + `typescript` installed.
- `src/health.ts` — pure scoring module (Balance 30 / Diversity 20 /
  Activity 30 / Reliability 20, grades A–F), formula documented in code
  and README.
- `src/rpc.ts` — read-only fetching: SOL balance, token accounts from
  both the SPL Token and Token-2022 programs (jsonParsed), and the 50
  most recent signatures with 30-day activity and failure counts.
- `src/report.ts` — standalone single-file HTML report (inline CSS,
  score bars, snapshot table, holdings table).
- `src/cli.ts` — CLI with text summary, `--html`, `--json`, `--rpc`.
- `test/health.test.ts` — 7 unit tests for the scoring logic.

**Verified today (real mainnet data, public RPC)**
- `npm run typecheck` clean; `npm test` 7/7 passing.
- Ran the CLI against three well-known public addresses; all three
  produced sensible, distinct reports (HTML copies in `examples/`):
  - System Program (`1111…1111`): score 65.2 (B) — 0 SOL shown, 8,935
    token accounts (it is a program account, so an unusual profile).
  - `vines1vzr…NKPTg`: score 38.0 (D) — 0.0399 SOL, 8 token accounts,
    only 2 tx in the last 30 days.
  - `9WzDXwBb…AWWM`: score 97.2 (A) — a very large, very active wallet.
- Invalid address input fails with a clear error message and exit code 1.

**Bugs found & fixed the same day**
- First typecheck failed: this version of `@solana/kit` does not export
  `lamportsToSol`; replaced with an exact bigint-based conversion.
- First HTML reports for whale wallets were 300–800 KB because every
  holding was listed; capped the holdings table at the top 50 by amount
  with a "…and N more" note. Reports are now ~9 KB.

**Honest limitations right now**
- Token holdings are shown by mint address, not symbol — most readers
  won't recognise mints. Planned fix: a small built-in symbol map for
  major tokens.
- Only the 50 most recent transactions are inspected, so "activity" is a
  recent-window view, not a lifetime statistic.
- The public RPC is rate-limited; heavy wallets can be slow.

**Next**
- Prepare the Winter Challenge registration materials and workshop plan
  (user steps), then record Race Update #1 once the challenge opens
  (submissions open 2026-12-10; Race Updates deadline 2027-01-19).

## 2026-12-11 — Friendlier token labels

**Done today**
- `src/tokens.ts` — a small, hand-checked map of 15 major mints to symbols
  (wSOL, USDC, USDT, mSOL, JitoSOL, bSOL, JUP, PYTH, RAY, ORCA, BONK, WIF,
  POPCAT, MEW, HNT). Unknown mints are shown shortened and never guessed —
  a wrong symbol is worse than no symbol.
- HTML report holdings now lead with the symbol (full mint kept alongside);
  CLI top-holdings lines use the same label.
- `test/tokens.test.ts` — 4 new tests (known mint, unknown mint, label
  format, shortening).

**Verified today**
- `npm run typecheck` clean; `npm test` 11/11 passing (7 scoring + 4 labels).
- Rendered a synthetic report: USDC and BONK rows show symbols, an unknown
  mint shows the raw mint with no invented symbol.

**Next**
- Large-transfer flags in the activity section (roadmap). Race Update #2
  approved by the user on 2026-12-12 and prepared from this progress.
