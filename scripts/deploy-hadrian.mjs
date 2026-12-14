// Deploy RouteReceiptRegistry to Rome Hadrian with the VM Khusus Airdrop keystore.
// Testnet only. Refuses to run unless the wallet already holds test USDC gas.
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED = "0x5B677De5a32017AeC562A226ba6d33C5AE596065";
const RPC = "https://hadrian.testnet.romeprotocol.xyz/";
const artifact = JSON.parse(readFileSync(join(root, "artifacts/RouteReceiptRegistry.json"), "utf8"));

const password = readFileSync(join(homedir(), ".wallet-agent-claim/.keystore-password"), "utf8").trim();
const store = JSON.parse(readFileSync(join(homedir(), ".wallet-agent/auth/encrypted-keys.json"), "utf8"));
const addr = Object.keys(store.keys)[0];
if (!addr || addr.toLowerCase() !== EXPECTED.toLowerCase()) throw new Error("store address mismatch");
const { KeyEncryption } = await import(join(homedir(), "workspace/skill-sources/wallet-agent/dist/crypto/key-encryption.js"));
const viem = await import(join(homedir(), "workspace/polyester-testnet/node_modules/viem/_esm/index.js"));
const { privateKeyToAccount } = await import(join(homedir(), "workspace/polyester-testnet/node_modules/viem/_esm/accounts/index.js"));
const account = privateKeyToAccount(KeyEncryption.decryptPrivateKey(store.keys[addr], password));
if (account.address.toLowerCase() !== EXPECTED.toLowerCase()) throw new Error("owner mismatch");

const chain = viem.defineChain({
  id: 200010,
  name: "Rome Hadrian",
  nativeCurrency: { name: "Test USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: [RPC] } },
  blockExplorers: { default: { name: "Via Hadrian", url: "https://via-hadrian.testnet.romeprotocol.xyz" } },
  testnet: true
});
const publicClient = viem.createPublicClient({ chain, transport: viem.http(RPC) });
const walletClient = viem.createWalletClient({ account, chain, transport: viem.http(RPC) });

const balance = await publicClient.getBalance({ address: EXPECTED });
console.log("HADRIAN_BALANCE_WEI=" + balance.toString());
if (balance < 500000000000000000n) {
  console.log("BLOCKED=needs at least 0.5 test USDC gas from Circle faucet plus Rome bridge");
  process.exit(2);
}

const deployTx = await walletClient.deployContract({ abi: artifact.abi, bytecode: artifact.bytecode });
console.log("DEPLOY_TX=" + deployTx);
const receipt = await publicClient.waitForTransactionReceipt({ hash: deployTx, timeout: 180000 });
if (receipt.status !== "success" || !receipt.contractAddress) throw new Error("deploy failed");
console.log("CONTRACT=" + receipt.contractAddress);

const routeHash = viem.keccak256(viem.stringToBytes(`rome-route-receipt-desk:${EXPECTED.toLowerCase()}:hadrian:genesis`));
const receiptTx = await walletClient.writeContract({
  address: receipt.contractAddress,
  abi: artifact.abi,
  functionName: "recordRouteCheck",
  args: [0, routeHash]
});
console.log("RECEIPT_TX=" + receiptTx);
const useReceipt = await publicClient.waitForTransactionReceipt({ hash: receiptTx, timeout: 180000 });
if (useReceipt.status !== "success") throw new Error("receipt transaction failed");
const total = await publicClient.readContract({ address: receipt.contractAddress, abi: artifact.abi, functionName: "totalReceipts" });
console.log("TOTAL_RECEIPTS=" + total.toString());

writeFileSync(join(root, "deployment.json"), JSON.stringify({
  network: "Rome Hadrian",
  chainId: 200010,
  contract: receipt.contractAddress,
  deployTx,
  receiptTx,
  deployer: EXPECTED,
  status: "live_on_hadrian_testnet"
}, null, 2) + "\n");
console.log("DEPLOYMENT_SAVED=true");
