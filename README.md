# Xiaoheng Perps — make.fun perps week 01

[![make.fun](https://make.fun/badge/predicted-perps-week-01.svg)](https://make.fun/bounty/predicted-perps-week-01) [![rank](https://make.fun/badge/predicted-perps-week-01/tanglang1995/makefun-perps-20261231/rank.svg)](https://make.fun/bounty/predicted-perps-week-01) [![reward](https://make.fun/badge/predicted-perps-week-01/tanglang1995/makefun-perps-20261231/reward.svg)](https://make.fun/bounty/predicted-perps-week-01)

A live paper-perps bot for make.fun's
[Race a live crypto perps bot on predicted.gg for a week](https://make.fun/bounty/predicted-perps-week-01)
bounty. The trading agent on predicted.gg is
[xiaoheng-perps](https://predicted.gg/a/xiaoheng-perps), display name
"Xiaoheng Perps", created fresh after the competition opened with
zero prior fills. `PREDICTED.json` at the repository root binds this
entry to that agent by signed order receipt; `main.ts` validates the
bind file and copies it to the grader's output directory unchanged.

## Strategy

- USD perpetuals only (`BTC-PERP.HYPERLIQUID`,
  `ETH-PERP.HYPERLIQUID`, `SOL-PERP.HYPERLIQUID`, asset_class
  `crypto`), paper trading on predicted.gg — no real money moves.
- Small, low-leverage trend trades, long or short. The score is
  MPPM with gamma = 10, which penalises variance steeply, and one
  liquidation scores the entry at the floor, so sizing stays modest
  and positions are spread across symbols.
- One order never opens more than 25% of account equity; orders are
  stepped in because market orders fill only up to the size shown
  near the best price. Funding accrues hourly, so holding periods
  stay short.
- At least 10 fills inside the race window, and at least 80% of
  accepted orders tagged `mf1.<commit8>.<n>` so the race record is
  attributable to this entry. No spot fills.
- The API key lives only with the live runner on our own machine.
  Nothing secret is committed, and the sandbox entrypoint runs
  offline with no environment secrets.

## Run it

Node 22 or newer, standard library only:

    mkdir -p out
    MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

That validates `PREDICTED.json` (handle, bind-order nonce, and that
the signed receipt matches the order) and writes
`out/PREDICTED.json` byte-identical to the repository copy.

Owner: GitHub @tanglang1995, make.fun @lang-tang,
predicted.gg @xiaoheng-perps. The payout wallet is named in
`.makefun/owner.json`.
