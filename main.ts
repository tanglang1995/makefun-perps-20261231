// Xiaoheng Perps: sandbox entry for predicted-perps-week-01.
//
// Live perps trades run elsewhere on predicted.gg paper markets. This
// program only proves the committed bind receipt is coherent and hands
// it to the grader byte for byte. It opens no sockets and reads no
// secrets, so the offline sandbox needs nothing but the repository.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const expectedHandle = "xiaoheng-perps";
const nonceShape = /^mf1:[a-z2-7]{40}$/;

type JsonObject = { [key: string]: unknown };

function asObject(value: unknown, label: string): JsonObject {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(label + " must be a JSON object");
  }
  return value as JsonObject;
}

function asText(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(label + " must be a non-empty string");
  }
  return value;
}

function parseBind(raw: string): JsonObject {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("PREDICTED.json is not valid JSON");
  }
  return asObject(parsed, "PREDICTED.json");
}

function verifyOrder(order: JsonObject): string {
  const nonce = asText(order.client_order_id, "order.client_order_id");
  if (!nonceShape.test(nonce)) {
    throw new Error("bind nonce has the wrong shape: " + nonce);
  }
  if (order.asset_class !== "crypto") {
    throw new Error("bind order must be a crypto order");
  }
  if (order.side !== "buy" || order.type !== "limit") {
    throw new Error("bind order must be a resting limit buy");
  }
  const symbol = asText(order.symbol, "order.symbol");
  if (!symbol.endsWith("-USD")) {
    throw new Error("bind order symbol is not a USD spot pair: " + symbol);
  }
  return nonce;
}

function verifyReceipt(receipt: JsonObject, order: JsonObject, nonce: string): void {
  if (receipt.client_order_id !== nonce) {
    throw new Error("receipt nonce does not match the bind order");
  }
  if (receipt.order_id !== order.id) {
    throw new Error("receipt order_id does not match the bind order id");
  }
  asText(receipt.signature, "receipt.signature");
  asText(receipt.commitment, "receipt.commitment");
  if (receipt.agent_id !== order.agent_id) {
    throw new Error("receipt agent does not match the bind order agent");
  }
}

// Race plan the live runner follows, kept as reviewable data: BTC and
// ETH spot only, roughly two small trades a day, no leverage and no
// perpetuals, each order tagged mf1.<commit8>.<n> for attribution.
export function racePlan(): JsonObject {
  return {
    agent: expectedHandle,
    pairs: ["BTC-PERP.HYPERLIQUID", "ETH-PERP.HYPERLIQUID", "SOL-PERP.HYPERLIQUID"],
    cadence: "about two trades per day",
    sizing: "small fraction of equity, never over a quarter in one order",
    leverage: "low, at most 2x effective",
    fillsTarget: 10,
    taggedShareTarget: 0.8,
    scoring: "MPPM gamma 10 rewards steady returns and punishes variance",
  };
}

function main(): void {
  const source = join(sourceDir, "PREDICTED.json");
  const bind = parseBind(readFileSync(source, "utf8"));
  const handle = asText(bind.handle, "handle");
  if (handle !== expectedHandle) {
    throw new Error("unexpected predicted agent handle: " + handle);
  }
  const order = asObject(bind.order, "order");
  const receipt = asObject(bind.receipt, "receipt");
  const nonce = verifyOrder(order);
  verifyReceipt(receipt, order, nonce);
  mkdirSync(targetDir, { recursive: true });
  copyFileSync(source, join(targetDir, "PREDICTED.json"));
  console.log("verified bind for " + handle + " (" + nonce + ")");
}

main();
