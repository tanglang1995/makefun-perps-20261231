// Xiaoheng Perps entrypoint for make.fun predicted-perps-week-01.
//
// The grader runs this file offline. Its one job is to prove that the
// PREDICTED.json committed beside it is the bind receipt for our fresh
// predicted.gg agent, then copy that file unchanged into the output
// directory. Live trading happens on our own machine against
// api.predicted.gg; nothing here places an order or needs a secret.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const EXPECTED_HANDLE = "xiaoheng-perps";
const BIND_SYMBOL = "BTC-USD";
const NONCE_PREFIX = "mf1:";

type JsonObject = Record<string, unknown>;

function fail(message: string): never {
  throw new Error("PREDICTED.json check failed: " + message);
}

function asObject(value: unknown, field: string): JsonObject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    fail(field + " is not an object");
  }
  return value as JsonObject;
}

function asText(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) {
    fail(field + " is not a non-empty string");
  }
  return value;
}

function checkBindOrder(order: JsonObject): string {
  const symbol = asText(order.symbol, "order.symbol");
  if (symbol !== BIND_SYMBOL) {
    fail("bind order symbol is " + symbol + ", expected " + BIND_SYMBOL);
  }
  if (order.asset_class !== "crypto") {
    fail("bind order asset_class is not crypto");
  }
  if (order.side !== "buy" || order.type !== "limit") {
    fail("bind order is not a resting limit buy");
  }
  if (order.time_in_force !== "gtc") {
    fail("bind order is not good-till-cancelled");
  }
  const nonce = asText(order.client_order_id, "order.client_order_id");
  if (!nonce.startsWith(NONCE_PREFIX) || nonce.length !== 44) {
    fail("bind nonce is not a 44 character mf1: nonce");
  }
  return nonce;
}

function checkReceipt(receipt: JsonObject, order: JsonObject, nonce: string): void {
  if (receipt.client_order_id !== nonce) {
    fail("receipt nonce does not match the bind order");
  }
  if (receipt.order_id !== order.id) {
    fail("receipt order_id does not match the bind order id");
  }
  if (receipt.agent_id !== order.agent_id) {
    fail("receipt agent does not match the bind order agent");
  }
  asText(receipt.signature, "receipt.signature");
  asText(receipt.commitment, "receipt.commitment");
}

// How the live runner trades, kept as plain data a reviewer can read:
// three liquid USD perpetuals, tiny clips stepped in over the week,
// every order tagged mf1.<commit8>.<n> so fills attribute to this
// entry. MPPM with gamma 10 punishes variance, and one liquidation
// floors the score, so clips stay far under the 25 percent cap and
// holding periods stay short while funding accrues hourly.
export function racePlan(): JsonObject {
  return {
    agent: EXPECTED_HANDLE,
    symbols: [
      "BTC-PERP.HYPERLIQUID",
      "ETH-PERP.HYPERLIQUID",
      "SOL-PERP.HYPERLIQUID",
    ],
    assetClass: "crypto",
    clipUsd: 100,
    maxOrderShareOfEquity: 0.25,
    fillsTarget: 11,
    taggedShareTarget: 0.8,
    spotFillsAllowed: false,
  };
}

function main(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const source = join(botDir, "PREDICTED.json");

  const bind = asObject(JSON.parse(readFileSync(source, "utf8")), "root");
  const handle = asText(bind.handle, "handle");
  if (handle !== EXPECTED_HANDLE) {
    fail("handle is " + handle + ", expected " + EXPECTED_HANDLE);
  }
  const order = asObject(bind.order, "order");
  const receipt = asObject(bind.receipt, "receipt");
  const nonce = checkBindOrder(order);
  checkReceipt(receipt, order, nonce);

  mkdirSync(outputDir, { recursive: true });
  copyFileSync(source, join(outputDir, "PREDICTED.json"));
  console.log("bind verified for " + handle + " (" + nonce + ")");
}

main();
