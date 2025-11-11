# Business Requirements Document (BRD)

**Project Name:** Àfè [ah-feh] – Blockchain-Powered Nigerian Cultural Marketplace

**Date:** 04-Nov-2025

**Prepared by:** Team Lexus

---

## 1. Project Overview

### 1.1 Purpose

Waya is a fully decentralized, blockchain-powered e-commerce marketplace designed to showcase and sell authentic Nigerian traditional crafts, art, and cultural items.

The platform connects local artisans, seamstresses, fabric makers, jewellery makers, artists, furniture makers, and other creatives with buyers seeking genuine Nigerian products.

Waya empowers small business owners who lack a digital presence while preserving and promoting Nigerian cultural heritage through commerce — leveraging:

- Story Protocol for IP ownership and royalties
- Pinata for media storage
- Ceramic Network for decentralized identity and messaging

### 1.2 Objectives

- Provide a decentralized marketplace for Nigerian artisans to showcase and sell their work.
- Enable buyers to discover and purchase authentic cultural items with transparency and provenance.
- Use Story Protocol to establish on-chain IP ownership, royalties, and verification badges.
- Deliver a seamless UX through wallet abstraction (social login, gasless transactions).
- Preserve Nigerian cultural heritage through immutable, remixable IP assets.

### 1.3 Scope

**In Scope**

- Product listing and search with category filters.
- Decentralized seller storefronts (linked via Ceramic identity).
- Buyer accounts, cart, and order history.
- Real-time in-app messaging stored on Ceramic.
- Customer support with ai first design and then admin channelled if necessary
- On-chain seller verification through Story IP Badges.
- Smart contract payments with automatic royalty splits.
- Product categories: fashion, home décor, art, kitchenware, furniture, accessories.
- Responsive web-first app (mobile web + PWA).

**Out of Scope**

- Rental/lending features (future phase).
- Physical verification of products.
- Shipping logistics (sellers handle directly).
- Fiat-to-crypto conversion (future enhancement).

---

## 2. Stakeholders

| Stakeholder | Role | Responsibilities |
|------------|------|------------------|
| Buyers | Users | Browse, message, purchase, and review products. |
| Sellers / Artisans | Users | Create storefronts, mint IP assets, fulfill orders. |
| Admin Team | Internal | Verify sellers, mint badges, moderate marketplace. |
| Development Team | Internal | Build, deploy, and maintain decentralized infrastructure. |

---

## 3. Business Requirements

### 3.1 Functional Requirements

**Buyer Module**

- Register/Login using wallet abstraction (social login, email, or WalletConnect).
- Search and browse by category, price, or keyword.
- View decentralized product pages (Pinata images, Story metadata).
- Chat securely with sellers through Ceramic-encrypted messaging.
- Gasless checkout with ERC-4337 paymasters.
- View order history (Ceramic + blockchain).
- Leave ratings and reviews.

**Seller Module**

- Register/Login with wallet abstraction.
- Create Ceramic-based decentralized profile.
- Upload products → Pinata (IPFS) → Mint as Story IP Asset.
- Manage listings: price, availability, customization options, royalty percentage.
- Communicate with buyers.
- Access on-chain sales dashboard and royalty data.
- Receive direct payments via smart contracts.

**Admin Module**

- Review seller proofs (Pinata CIDs).
- Mint "Verified Artisan" IP Badges on Story Protocol.
- Manage product categories.
- Monitor authenticity and dispute reports.
- Generate on-chain + Ceramic analytics dashboards.

### 3.2 Non-Functional Requirements

| Requirement | Standard / Description |
|------------|----------------------|
| Performance | <2s page load; CDN-backed Pinata gateways |
| Scalability | 10K+ concurrent users; IPFS + Ceramic scale horizontally |
| Security | No central DB; all data encrypted and user-owned |
| Availability | 99.9% uptime using decentralized architecture |
| Usability | Zero blockchain learning curve; gasless, social login |
| Aesthetics | Nigerian cultural vibrancy — inspired by Ankara and Ibibio motifs |

---

## 4. Technical Requirements

| Component | Specification |
|-----------|--------------|
| Web App | Vite, React |
| Mobile | PWA; native iOS/Android (future phase) |
| Backend | Decentralized Stack: • Pinata (IPFS) — Media Storage • Ceramic Network — Profiles, Messaging, Orders • Story Protocol — IP Assets, Royalties, Verification Badges |
| Wallet Integration | thirdweb / Dynamic (ERC-4337 AA, gasless, social login) |
| Payments | $IP or stablecoins via Story smart contracts |
| Messaging | Ceramic Streams (end-to-end encrypted) |
| Storage | IPFS (Pinata) for media and metadata |
| Indexing | The Graph (for querying on-chain events) |

---

## 5. User Stories / Use Cases

**Buyer**

- As a buyer, I want to search for Ibibio bowls to find authentic crafts from Uyo.
- As a buyer, I want to message sellers about custom engravings securely.
- As a buyer, I want one-click, gasless checkout without blockchain complexity.

**Seller**

- As a seller, I want to mint my Ankara fabric as an IP asset so I can earn royalties on remixes.
- As a seller, I want to receive direct, instant payments without middlemen.
- As a seller, I want to prove authenticity with a verification video pinned to IPFS.

**Admin**

- As an admin, I want to verify sellers using video proofs and mint Story badges.
- As an admin, I want on-chain analytics to monitor platform performance.

---

## 6. Assumptions & Constraints

- Sellers have access to stable internet and can upload verification videos.
- Buyers prioritize authentic, verifiable Nigerian cultural IPs.
- Initial target market: Nigeria, expanding to diaspora markets.
- Sellers manage their own shipping and delivery logistics.
- No centralized database — all user and transaction data is decentralized.
- Gasless and beginner-friendly UX via ERC-4337 paymasters.

---

## 7. Success Metrics / KPIs

- Number of verified artisans with Story badges.
- Volume of IP Assets minted on Story.
- Number of royalty claims and remix collaborations.
- Volume of on-chain transactions.
- User retention via persistent Ceramic profiles.
- Platform traffic and interaction frequency (via The Graph).
- Average royalty earnings per artisan.

---

## 8. Risks & Mitigation

| Risk | Impact | Mitigation Strategy |
|------|--------|-------------------|
| Low seller adoption | High | Host onboarding workshops in Uyo; offer gas sponsorships |
| Fear of Web3 | High | Enable social login and local-language UX; provide video tutorials |
| Fake sellers | Medium | Enforce video verification + Story badge issuance |
| IPFS latency | Medium | Use Pinata CDN gateways for faster delivery |
| Smart contract vulnerabilities | High | Conduct audits via Story Foundation; deploy on testnet first |

---

## Closing Statement

**Àfè [ah-feh]** — The market square for ingenious Akwa Ibom art.

Built in Uyo. Powered by Story Protocol, Pinata, and Ceramic.

No central server. No fakes. Every craft is IP. Every artisan earns forever.

