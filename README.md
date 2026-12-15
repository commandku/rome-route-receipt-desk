# Rome Route Receipt Desk

Built by gracetyn.

A small Rome builder app that checks whether an EVM wallet is ready to use Rome Hadrian and records that check as a public testnet receipt.

## What it does

- Reads live Hadrian chain ID, test USDC gas balance, nonce, and gas price for any EVM address.
- Explains the exact next funding step when the wallet has no Hadrian gas.
- Links to the official Circle test USDC faucet and Rome Hadrian bridge.
- Records a route readiness receipt in `RouteReceiptRegistry` on Hadrian once the contract is deployed and the user has test USDC gas.
- Shows a live product dashboard with Hadrian status, total receipts, latest receipt, recent public receipt feed, wallet readiness score, and copyable share result.
- Makes no token, Laurels, eligibility, or reward promise.

## Rome network

- Network: Rome Hadrian
- Chain ID: `200010`
- RPC: `https://hadrian.testnet.romeprotocol.xyz/`
- Explorer: `https://via-hadrian.testnet.romeprotocol.xyz/`
- Gas: test USDC
- Settlement: Solana Devnet

Rome has no Hadrian faucet. The official funding route is Circle test USDC, then the Rome bridge into Hadrian. Rome suggests at least 0.5 test USDC for gas.

## Beginner guide

1. Open the Circle faucet and request test USDC on Ethereum Sepolia for your own EVM wallet. Never pay anyone for test tokens.
2. Use the official Rome bridge to move at least 0.5 test USDC into Hadrian. Use 1 test USDC if you want more room for gas.
3. Open the demo, paste your EVM address, and press **Check live readiness**. Checking is read only and does not connect your wallet.
4. If the checker says your wallet is ready, connect your browser wallet and record the receipt on Hadrian. Checking alone does not change the statistics. A successful record transaction adds one public receipt, raises the total, updates the latest receipt, and appears in the live feed within about 15 seconds.

Demo: https://commandku.github.io/rome-route-receipt-desk/

First public receipt: https://via-hadrian.testnet.romeprotocol.xyz/tx/0x8639f7ad43610a5132aab2f26b18a5a48e5d2c3ea5f7f152d898c7ac43d25f0b

## Common problems

- **Hadrian balance is still zero:** Circle sends test USDC to Ethereum Sepolia first. It becomes Hadrian gas only after the Rome bridge step, using the same wallet address.
- **Record button is disabled:** Run the live check first. The wallet needs at least 0.5 test USDC on Hadrian, and recording needs a browser wallet that can switch to chain `200010`.
- **Funds safety:** The contract stores only lane, route hash, recording wallet, and timestamp. It has no payable function and cannot custody funds.
- **Rewards:** A receipt proves only that a route check was recorded on Hadrian testnet. It does not promise Laurels, tokens, eligibility, or rewards.

## Contract

`contracts/RouteReceiptRegistry.sol` stores public route check receipts:

- lane direction
- route hash
- recording wallet
- timestamp

It holds no funds, has no payable function, and issues no token or points.

## Run locally

```bash
npm test
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Deploy to Hadrian

Deployment is testnet only and refuses to run until the deployer holds at least 0.5 test USDC on Hadrian.

```bash
npm run compile
npm run deploy:hadrian
```

The deploy script uses the existing VM keystore for the dedicated testnet wallet. It never prints the key or password.

## Status

Live on Rome Hadrian testnet.

- Contract: `0xfcc81ede02c12429bc87365c34dd8a7ca928e52c`
- Deploy tx: `0x28a6f075a48de0d77a3b3ef618ee07e5401a0fdd302efd18702d5e6510b6f995`
- First receipt tx: `0x8639f7ad43610a5132aab2f26b18a5a48e5d2c3ea5f7f152d898c7ac43d25f0b`
- Arena: https://arena.mainnet.romeprotocol.xyz/apps/rome-route-receipt-desk

Deployment details are also tracked in `deployment.json`.
