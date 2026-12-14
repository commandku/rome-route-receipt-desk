# Rome Route Receipt Desk

Built by gracetyn.

A small Rome builder app that checks whether an EVM wallet is ready to use Rome Hadrian and records that check as a public testnet receipt.

## What it does

- Reads live Hadrian chain ID, test USDC gas balance, nonce, and gas price for any EVM address.
- Explains the exact next funding step when the wallet has no Hadrian gas.
- Links to the official Circle test USDC faucet and Rome Hadrian bridge.
- Records a route readiness receipt in `RouteReceiptRegistry` on Hadrian once the contract is deployed and the user has test USDC gas.
- Makes no token, Laurels, eligibility, or reward promise.

## Rome network

- Network: Rome Hadrian
- Chain ID: `200010`
- RPC: `https://hadrian.testnet.romeprotocol.xyz/`
- Explorer: `https://via-hadrian.testnet.romeprotocol.xyz/`
- Gas: test USDC
- Settlement: Solana Devnet

Rome has no Hadrian faucet. The official funding route is Circle test USDC, then the Rome bridge into Hadrian. Rome suggests at least 0.5 test USDC for gas.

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

Honest current status is tracked in `deployment.json`. If the contract address is null, deployment is still waiting for test USDC gas through the official faucet and bridge route.
