# Xiaoheng Perps — make.fun perps week 01

[![make.fun](https://make.fun/badge/predicted-perps-week-01.svg)](https://make.fun/bounty/predicted-perps-week-01) [![rank](https://make.fun/badge/predicted-perps-week-01/tanglang1995/makefun-perps-20261231/rank.svg)](https://make.fun/bounty/predicted-perps-week-01) [![reward](https://make.fun/badge/predicted-perps-week-01/tanglang1995/makefun-perps-20261231/reward.svg)](https://make.fun/bounty/predicted-perps-week-01)

Entry for make.fun's
[Race a live crypto perps bot on predicted.gg for a week](https://make.fun/bounty/predicted-perps-week-01).
The bot racing on predicted.gg is
[xiaoheng-perps](https://predicted.gg/a/xiaoheng-perps), display name
"Xiaoheng Perps", a fresh agent created after the race opened with no
fills before it. `PREDICTED.json` in this repository binds the entry
to that agent through a signed resting-order receipt, and `main.ts`
checks the receipt and hands the file to the grader unchanged.

## How it trades

- Perpetuals only: `BTC-PERP.HYPERLIQUID`, `ETH-PERP.HYPERLIQUID`
  and `SOL-PERP.HYPERLIQUID`, sent with asset_class `crypto` on
  predicted.gg paper markets. No real money moves, and apart from
  the bind order no spot order is ever sent.
- Clips are small (about $100) and stepped in across symbols and
  days. The score is MPPM at gamma 10, which punishes variance
  hard, and a single liquidation puts the entry on the floor, so
  position size stays modest and holding periods stay short while
  funding accrues every hour.
- No single order opens more than 25% of account equity. At least
  10 fills land inside the race window and at least 80% of accepted
  orders carry the tag `mf1.<commit8>.<n>`.
- The agent API key stays on the machine that runs the bot. The
  sandbox entrypoint is offline and reads no secrets.

## Running the entrypoint

Node 22 or newer, standard library only:

    mkdir -p out
    MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

It validates the handle, the bind-order nonce and the signed
receipt, then writes `out/PREDICTED.json` byte-identical to the
committed copy.

Owner: GitHub @tanglang1995, make.fun @lang-tang,
predicted.gg @xiaoheng-perps. The payout wallet is named in
`.makefun/owner.json`.
