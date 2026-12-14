import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
let solc;
try { solc = require("solc"); }
catch { solc = require(join(process.env.HOME, "workspace/qms-token/node_modules/solc")); }

const source = readFileSync(join(root, "contracts/RouteReceiptRegistry.sol"), "utf8");
const input = {
  language: "Solidity",
  sources: { "RouteReceiptRegistry.sol": { content: source } },
  settings: {
    optimizer: { enabled: true, runs: 200 },
    outputSelection: { "*": { "*": ["abi", "evm.bytecode.object", "evm.deployedBytecode.object", "metadata"] } }
  }
};
const output = JSON.parse(solc.compile(JSON.stringify(input)));
const errors = (output.errors || []).filter((e) => e.severity === "error");
if (errors.length) {
  console.error(errors.map((e) => e.formattedMessage).join("\n"));
  process.exit(1);
}
const artifact = output.contracts["RouteReceiptRegistry.sol"].RouteReceiptRegistry;
mkdirSync(join(root, "artifacts"), { recursive: true });
writeFileSync(join(root, "artifacts/RouteReceiptRegistry.json"), JSON.stringify({
  contractName: "RouteReceiptRegistry",
  compiler: solc.version(),
  abi: artifact.abi,
  bytecode: "0x" + artifact.evm.bytecode.object,
  deployedBytecode: "0x" + artifact.evm.deployedBytecode.object
}, null, 2) + "\n");
console.log(`Compiled RouteReceiptRegistry with solc ${solc.version()}`);
console.log(`Creation bytecode bytes: ${(artifact.evm.bytecode.object.length / 2)}`);
