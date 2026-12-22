# GOLDIE WALLET

**Your crypto. Your control.**

A web-based, native self-custody USDT wallet. Initial network target: TRON (TRC20).

## Product decisions

- Product: USDT wallet
- Platform: responsive web application
- Custody: native self-custody; users control their own keys
- Audience: global, subject to applicable local laws
- Initial network: TRON (TRC20)
- Development network: TRON Shasta testnet

## Current milestone — Foundation

The repository contains the initial Next.js + TypeScript application shell and GOLDIE black-and-champagne-gold landing page.

Not yet implemented: wallet generation, key derivation, secret encryption, recovery, transaction signing, broadcasting, or real-money transfers.

## Development

Requirements: Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Before opening a pull request:

```bash
npm run build
npm run lint
```

## Planned architecture

- Next.js + TypeScript web application
- Browser-side wallet core and local signing
- Backend limited to public blockchain data, indexing, and notifications
- PostgreSQL only for non-secret application data
- TRON testnet integration before any mainnet capability

## Security principles

- Never send private keys, seed phrases, or recovery material to the backend.
- Never log or transmit wallet secrets to analytics or customer support.
- Use established, reviewed cryptographic libraries; do not invent cryptography.
- Show the network, recipient, amount, and fees before transaction approval.
- Test recovery and transaction signing independently before enabling transfers.
- Do not use real funds with this prototype.

## Regulatory note

A non-custodial wallet can still trigger legal obligations depending on its features and operating jurisdictions. Obtain jurisdiction-specific legal and compliance review before public release.
