# Stark Stealth Address

Stark Stealth Address is a demo-ready MVP for PIVY-style stealth payment links on Starknet, paired with a live Starkzap gasless execution layer.

## Core flow

1. Receiver creates a pay page and keeps the generated recovery secret local
2. The browser derives recipient meta keys and only sends the public keys to the backend
3. Sender opens `/pay/[id]`, enters an amount if needed, and taps pay
4. The backend derives a one-time stealth address from the recipient meta keys plus an ephemeral key, then sends a Starkzap-sponsored transfer
5. Receiver opens `/claim/[id]`, enters the recovery secret, decrypts the payment notes, and derives the matching one-time stealth keys locally

## Stack

- Next.js App Router
- TypeScript
- TailwindCSS
- Framer Motion
- QR code generation via `qrcode`
- Starkzap SDK + starknet.js

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Copy `.env.example` to `.env.local` and fill in:

- `STARKNET_OPERATOR_PRIVATE_KEY`
- `STARKNET_NETWORK`
- `STARKNET_RPC_URL` if you want a custom RPC
- `STARKNET_PAYMASTER_NODE_URL` if you want a custom paymaster node
- `STARKNET_PAYMENT_TOKEN` if you want a token other than `WBTC`

## API routes

- `POST /api/create-link`
- `GET /api/link/[id]`
- `POST /api/pay`

## Notes

- Link storage is in-memory for MVP speed, so links reset when the server restarts.
- The recovery secret never leaves the browser in the normal create/unlock flow.
- The backend stores public meta keys plus encrypted payment notes, not the receiver’s stealth private keys.
- Every payment creates a fresh counterfactual OpenZeppelin Starknet receiving address.
- `lib/starkzap.ts` uses the real Starkzap SDK and AVNU paymaster flow for sponsored transactions.
- The sender stays walletless in this MVP because the backend uses an operator wallet to execute the on-chain transfer after checkout. A production rollout should pair this with a real off-chain payment authorization layer.
- This is inspired by PIVY’s stealth flow, but the meta-key seed is currently a local recovery secret plus optional PIN rather than a wallet-signature-based derivation flow.
