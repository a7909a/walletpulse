# WalletPulse 🩺

A tiny TypeScript tool that turns any Solana wallet address into a readable
**health report** — a CLI summary in your terminal, plus a standalone HTML
page you can open in any browser.

Built for the **Superteam Vietnam Winter Challenge** (Developer Tooling).
Pure TypeScript on [`@solana/kit`](https://www.npmjs.com/package/@solana/kit) —
no Rust, no Anchor, no API keys, no paid services. All data comes from the
public Solana mainnet RPC, read-only.

## What it reports

- **SOL balance**
- **Token accounts** owned (SPL Token + Token-2022), and non-zero holdings
- **Recent activity** — the 50 most recent transactions: how many landed in
  the last 30 days, how many failed, and the activity window they span
- **Health score (0–100)** — a simple, transparent heuristic:

  | Component   | Points | Formula                                             |
  | ----------- | ------ | --------------------------------------------------- |
  | Balance     | 0–30   | `30 * SOL / (SOL + 2)`                              |
  | Diversity   | 0–20   | 2 pts per token account, capped at 10 accounts      |
  | Activity    | 0–30   | 1.5 pts per tx in the last 30 days, capped at 20 tx |
  | Reliability | 0–20   | share of recent transactions that did not error     |

  Grades: A ≥ 80, B ≥ 65, C ≥ 50, D ≥ 35, F below.
  The score is a summary of observable activity — **not** a financial
  rating, and not a judgement about any wallet or its owner.

## Run it

```bash
npm install
npm run check -- <WALLET_ADDRESS>                      # text summary
npm run check -- <WALLET_ADDRESS> --html report.html    # + standalone HTML report
npm run check -- <WALLET_ADDRESS> --json               # raw JSON snapshot
npm run check -- <WALLET_ADDRESS> --rpc <RPC_URL>      # custom RPC endpoint
npm test                                               # unit tests (scoring logic)
npm run typecheck
```

Requires Node ≥ 20. Example reports generated from real mainnet data live
in [`examples/`](examples/).

## Layout

- `src/health.ts` — scoring logic (pure, unit-tested, no network)
- `src/tokens.ts` — hand-checked symbol labels for major mints (unknown mints are never guessed)
- `src/rpc.ts` — read-only RPC fetching via `@solana/kit`
- `src/report.ts` — standalone HTML report rendering
- `src/cli.ts` — command-line entry point
- `test/` — scoring and token-label tests
- `BUILDLOG.md` — an honest, dated log of what was actually built, in order

## Roadmap

- [x] MVP: balance, token accounts, recent activity, health score, CLI + HTML
- [x] Friendlier token labels (known mint → symbol) in the report
- [ ] Large-transfer flags in the activity section
- [ ] Static project page

## License

MIT
