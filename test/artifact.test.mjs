import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const artifact = JSON.parse(readFileSync(new URL("../artifacts/RouteReceiptRegistry.json", import.meta.url), "utf8"));
const source = readFileSync(new URL("../contracts/RouteReceiptRegistry.sol", import.meta.url), "utf8");

test("artifact exposes the receipt API", () => {
  const names = artifact.abi.filter((x) => x.type === "function").map((x) => x.name);
  assert.deepEqual(names.sort(), ["getReceipt", "lastReceiptIdOf", "receiptCountOf", "recordRouteCheck", "totalReceipts"]);
  assert.match(artifact.bytecode, /^0x[0-9a-f]+$/i);
  assert.ok(artifact.bytecode.length > 1000);
});

test("contract rejects empty hashes and makes no reward claim", () => {
  assert.match(source, /EmptyRouteHash/);
  assert.match(source, /no token, reward, or eligibility promise/i);
  assert.doesNotMatch(source, /payable|transfer\(|call\{value/);
});
