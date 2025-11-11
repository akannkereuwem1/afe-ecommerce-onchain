# Story Protocol Integration & Seller Dashboard Implementation Plan

**Project:** Àfè - Blockchain-Powered Nigerian Cultural Marketplace  
**Date:** January 2025  
**Hackathon:** Story Foundation  
**Status:** In Progress

---

## Overview

This plan implements the full seller experience for Àfè marketplace, integrating Story Protocol for IP asset minting, Dynamic wallet for authentication, Pinata for IPFS storage, and Ceramic for decentralized profiles and messaging. The implementation follows the PRD requirements and Story Foundation hackathon guidelines.

## Technology Stack Alignment

### Core Integrations
- **Story Protocol SDK** (`@story-protocol/core-sdk`): IP asset registration, licensing, royalties
- **Dynamic SDK** (`@dynamic-labs/sdk-react-core`): Wallet abstraction with social login
- **Pinata SDK** (`pinata-web3`): IPFS media storage for product images/audio
- **Ceramic Network** (`@ceramicnetwork/http-client`, `@ceramicnetwork/streamid`): Decentralized profiles and messaging
- **viem**: Ethereum library for Story Protocol interactions
- **wagmi**: React hooks for Ethereum (used alongside Dynamic)

## Implementation Phases

### Phase 1: Dependencies & Configuration Setup

**1.1 Install Required Packages**
- Install Story Protocol core SDK: `@story-protocol/core-sdk`
- Install Dynamic wallet SDK: `@dynamic-labs/sdk-react-core`, `@dynamic-labs/wagmi-connector`, `@dynamic-labs/ethereum`
- Install Pinata SDK: `pinata-web3`
- Install Ceramic client: `@ceramicnetwork/http-client`
- Install viem and wagmi: `viem`, `wagmi`, `@tanstack/react-query`
- Install additional utilities: `crypto` (for hashing), `axios` (for API calls)

**1.2 Environment Configuration**
- Create `.env` file with:
  - `VITE_PINATA_JWT`: Pinata API JWT token
  - `VITE_DYNAMIC_ENVIRONMENT_ID`: Dynamic environment ID
  - `VITE_CERAMIC_NODE_URL`: Ceramic network node URL (default: `https://ceramic-clay.3boxlabs.com`)
  - `VITE_STORY_CHAIN_ID`: Story network chain ID (`"aeneid"` for testnet)
  - `VITE_STORY_SPG_NFT_CONTRACT`: Story Protocol SPG NFT contract address

**1.3 Story Protocol Client Setup**
- Create `frontend/src/lib/storyClient.ts`:
  - Initialize StoryClient with Dynamic wallet integration
  - Configure for Story Network (Aeneid testnet)
  - Export reusable client instance

**1.4 Pinata Client Setup**
- Create `frontend/src/lib/pinataClient.ts`:
  - Initialize PinataSDK with JWT
  - Create utility functions: `uploadImageToIPFS()`, `uploadJSONToIPFS()`, `uploadAudioToIPFS()`

**1.5 Ceramic Client Setup**
- Create `frontend/src/lib/ceramicClient.ts`:
  - Initialize Ceramic HTTP client ✅ (Basic client done)
  - Set up ComposeDB for profile streams ⚠️ (Requires additional packages)
  - Create profile management utilities ⚠️ (Pending ComposeDB setup)
  
  **Note:** Current implementation uses basic Ceramic HTTP client. For full ComposeDB functionality:
  - Install: `@composedb/client`, `@composedb/devtools`, `@composedb/devtools-node`
  - Create GraphQL model definitions for seller profiles and products
  - Set up DID authentication with Dynamic wallet
  - Deploy composites to Ceramic node
  - See `CERAMIC_COMPOSEDB_ANALYSIS.md` for detailed plan

### Phase 2: Wallet Integration with Dynamic

**2.1 Dynamic Provider Setup**
- Update `frontend/src/main.tsx`:
  - Wrap app with DynamicContextProvider
  - Configure Dynamic with Story Network support
  - Set up wagmi provider integration

**2.2 Wallet Context**
- Create `frontend/src/context/WalletContext.tsx`:
  - Provide wallet connection state
  - Expose `connectWallet()`, `disconnectWallet()`, `walletAddress`
  - Handle social login (Google, Twitter, email)

**2.3 Wallet Connection UI**
- Create `frontend/src/components/WalletConnect.tsx`:
  - Dynamic wallet connection modal
  - Display connected wallet address
  - Show balance ($IP token)

### Phase 3: Seller Onboarding Flow

**3.1 Become a Seller Button Activation**
- Update `frontend/src/pages/Home.tsx`:
  - Convert "Become a Seller" button to Link/function
  - Route to `/seller/onboard` or trigger wallet connect if not connected
  - Add loading states

**3.2 Seller Onboarding Page**
- Create `frontend/src/pages/SellerOnboard.tsx`:
  - Step 1: Wallet connection (if not connected)
  - Step 2: Basic profile creation (name, location, bio)
  - Step 3: Verification video upload (Pinata)
  - Step 4: Create Ceramic profile stream
  - Step 5: Redirect to seller dashboard

**3.3 Seller Profile Creation**
- Create `frontend/src/lib/ceramic/profile.ts`:
  - Define profile schema (name, location, bio, verificationCID)
  - Create/update Ceramic profile stream
  - Link profile to wallet address

### Phase 4: Product Listing & IP Asset Minting

**4.1 Product Upload Form**
- Create `frontend/src/components/ProductUploadForm.tsx`:
  - Product details: name, description, category, price
  - Image upload (primary + alternate view)
  - Audio upload (for Ekong Nke products)
  - Royalty percentage input
  - License terms selection (commercial remix, non-commercial, etc.)

**4.2 IPFS Upload Flow**
- Create `frontend/src/lib/ipfs/productUpload.ts`:
  - Upload product images to Pinata
  - Upload audio files to Pinata
  - Create IP metadata JSON (following IPA Metadata Standard)
  - Create NFT metadata JSON
  - Return IPFS hashes and URIs

**4.3 Story IP Asset Registration**
- Create `frontend/src/lib/story/registerIPAsset.ts`:
  - Use Story SDK to register IP asset
  - Attach license terms (PILFlavor.commercialRemix or custom)
  - Set royalty percentage
  - Return IP ID and transaction hash

**4.4 Product Creation Integration**
- Create `frontend/src/pages/SellerDashboard/AddProduct.tsx`:
  - Combine upload form + IPFS + Story registration
  - Show progress: Upload → Pinata → Story Registration
  - Display success with IP ID and explorer link
  - Save product reference to Ceramic stream

### Phase 5: Seller Dashboard

**5.1 Dashboard Layout**
- Create `frontend/src/pages/SellerDashboard/index.tsx`:
  - Sidebar navigation (Products, Analytics, Messages, Orders, Settings)
  - Main content area with routing
  - Header with wallet info and $IP balance

**5.2 Products Management**
- Create `frontend/src/pages/SellerDashboard/Products.tsx`:
  - List all seller's products (from Ceramic + Story IP IDs)
  - Display IP asset status (registered, verified)
  - Edit product details
  - View IP asset on Story explorer
  - Show royalty earnings per product

**5.3 Analytics Dashboard**
- Create `frontend/src/pages/SellerDashboard/Analytics.tsx`:
  - Total products minted (Story IP count)
  - Total sales volume ($IP)
  - Royalty earnings (from Story Protocol)
  - Remix/derivative count
  - Charts using recharts or similar

**5.4 Royalty Claims**
- Create `frontend/src/pages/SellerDashboard/Royalties.tsx`:
  - List all claimable royalties (from Story Protocol)
  - Claim revenue using `client.royalty.claimAllRevenue()`
  - Show claim history
  - Display $IP balance

**5.5 Order Management**
- Create `frontend/src/pages/SellerDashboard/Orders.tsx`:
  - List orders (from Ceramic streams)
  - Order status: Pending, Processing, Shipped, Completed
  - Update order status
  - View buyer details

**5.6 Messaging System**
- Create `frontend/src/pages/SellerDashboard/Messages.tsx`:
  - List conversations (from Ceramic messaging streams)
  - Chat interface with buyers
  - End-to-end encrypted messages
  - Real-time updates

**5.7 Settings**
- Create `frontend/src/pages/SellerDashboard/Settings.tsx`:
  - Update profile (Ceramic stream)
  - Wallet management
  - Notification preferences
  - Verification status

### Phase 6: Routing & Navigation

**6.1 Update App Routes**
- Update `frontend/src/App.tsx`:
  - Add `/seller/onboard` route
  - Add `/seller/dashboard` route (protected)
  - Add `/seller/dashboard/*` nested routes
  - Add route protection (require wallet connection)

**6.2 Protected Route Component**
- Create `frontend/src/components/ProtectedRoute.tsx`:
  - Check wallet connection
  - Redirect to onboarding if not seller
  - Show loading state

**6.3 Navigation Updates**
- Update `frontend/src/components/NavBar.tsx`:
  - Add "Seller Dashboard" link (if seller)
  - Show wallet address/balance
  - Add disconnect option

### Phase 7: Data Management

**7.1 Ceramic Streams Schema**
- Define schemas in `frontend/src/lib/ceramic/schemas.ts`:
  - Seller profile schema
  - Product listing schema
  - Order schema
  - Message schema

**7.2 Data Fetching Hooks**
- Create `frontend/src/hooks/useSellerProfile.ts`:
  - Fetch seller profile from Ceramic
  - Update profile
  - Cache profile data

- Create `frontend/src/hooks/useSellerProducts.ts`:
  - Fetch products from Ceramic streams
  - Query Story Protocol for IP asset details
  - Combine data for display

- Create `frontend/src/hooks/useRoyalties.ts`:
  - Query Story Protocol for royalty data
  - Calculate claimable amounts
  - Track claim history

### Phase 8: UI/UX Enhancements

**8.1 Loading States**
- Add loading spinners for:
  - Wallet connection
  - IPFS uploads
  - Story Protocol transactions
  - Ceramic stream operations

**8.2 Error Handling**
- Create error boundaries
- Show user-friendly error messages
- Retry mechanisms for failed transactions

**8.3 Success Notifications**
- Toast notifications for:
  - Successful wallet connection
  - Product minted
  - Royalty claimed
  - Profile updated

**8.4 Transaction Status**
- Show transaction hashes
- Link to Story explorer
- Poll for transaction confirmation

### Phase 9: Testing & Demo Preparation

**9.1 Testnet Setup**
- Configure Story Protocol testnet (Aeneid)
- Get testnet $IP tokens from faucet
- Test full flow: upload → mint → claim royalties

**9.2 Demo Data**
- Create sample seller profile
- Mint sample products
- Generate demo analytics data

**9.3 Documentation**
- Update README with setup instructions
- Document environment variables
- Add Story Protocol integration guide

## File Structure

```
frontend/src/
├── lib/
│   ├── storyClient.ts          # Story Protocol client
│   ├── pinataClient.ts         # Pinata IPFS client
│   ├── ceramicClient.ts        # Ceramic client
│   ├── story/
│   │   ├── registerIPAsset.ts
│   │   └── claimRoyalties.ts
│   ├── ipfs/
│   │   └── productUpload.ts
│   └── ceramic/
│       ├── profile.ts
│       └── schemas.ts
├── context/
│   └── WalletContext.tsx       # Dynamic wallet context
├── components/
│   ├── WalletConnect.tsx
│   ├── ProductUploadForm.tsx
│   └── ProtectedRoute.tsx
├── pages/
│   ├── SellerOnboard.tsx
│   └── SellerDashboard/
│       ├── index.tsx
│       ├── Products.tsx
│       ├── Analytics.tsx
│       ├── Royalties.tsx
│       ├── Orders.tsx
│       ├── Messages.tsx
│       ├── Settings.tsx
│       └── AddProduct.tsx
└── hooks/
    ├── useSellerProfile.ts
    ├── useSellerProducts.ts
    └── useRoyalties.ts
```

## Key Implementation Details

### Story Protocol Integration
- Use `StoryClient.newClient()` with Dynamic wallet
- Register IP assets with `client.ipAsset.registerIpAsset()`
- Attach license terms using `PILFlavor.commercialRemix()`
- Claim royalties with `client.royalty.claimAllRevenue()`
- Chain ID: `"aeneid"` for Story testnet
- SPG NFT Contract: `0xc32A8a0FF3beDDDa58393d022aF433e78739FAbc` (public testnet contract)

### IP Metadata Standard
- Follow IPA Metadata Standard from Story docs
- Include: title, description, image, mediaUrl, creators array
- Hash metadata for on-chain verification
- Example structure:
```typescript
{
  title: "Product Name",
  description: "Product description",
  image: "https://ipfs.io/ipfs/{imageHash}",
  imageHash: "0x...",
  mediaUrl: "https://ipfs.io/ipfs/{mediaHash}",
  mediaHash: "0x...",
  mediaType: "image/png" | "audio/mpeg",
  creators: [{
    name: "Seller Name",
    address: "0x...",
    contributionPercent: 100
  }]
}
```

### Ceramic Integration
- Use ComposeDB for profile and product streams ⚠️ (Requires ComposeDB packages)
- Encrypt sensitive data
- Link streams to wallet addresses (via DID authentication)
- Use ComposeDB GraphQL client for queries (not just HTTP client)
- **Current Status:** Basic Ceramic HTTP client installed ✅
- **Next Steps:** Install ComposeDB packages, create models, set up composites
- **Reference:** See `CERAMIC_COMPOSEDB_ANALYSIS.md` for implementation details

### Dynamic Wallet
- Support social login (Google, Twitter, email)
- Gasless transactions via ERC-4337 paymaster
- Seamless UX for non-crypto users
- Environment ID from Dynamic dashboard

### Pinata IPFS
- Upload images, audio, and JSON metadata
- Use Pinata SDK with JWT authentication
- Return IPFS hashes and gateway URLs
- Use CDN-backed gateways for fast delivery

## Environment Variables

Create `.env` file in `frontend/` directory:

```env
VITE_PINATA_JWT=your_pinata_jwt_token
VITE_DYNAMIC_ENVIRONMENT_ID=your_dynamic_env_id
VITE_CERAMIC_NODE_URL=http://localhost:7007  # Run local node: `ceramic daemon`
# Note: Old URL https://ceramic-clay.3boxlabs.com is deprecated
# For production: Run your own Ceramic node or use third-party provider
VITE_STORY_CHAIN_ID=aeneid
VITE_STORY_SPG_NFT_CONTRACT=0xc32A8a0FF3beDDDa58393d022aF433e78739FAbc
```

## Success Criteria

- ✅ Seller can connect wallet via Dynamic (social login)
- ✅ Seller can upload product images/audio to Pinata
- ✅ Product is minted as Story IP asset with license terms
- ✅ Seller dashboard displays products, analytics, royalties
- ✅ Seller can claim royalties from Story Protocol
- ✅ Messaging works via Ceramic streams
- ✅ All data is decentralized (no central database)
- ✅ Full integration with Story Protocol (not mock)
- ✅ Complete seller dashboard with all features

## Implementation Notes

- Start with wallet connect only for onboarding (incremental approach per user requirement)
- Full Story Protocol integration (not mock) per user requirement
- Complete seller dashboard with all features (analytics, messaging, orders) per user requirement
- Ensure alignment with Story Foundation hackathon requirements
- Follow PRD specifications for decentralized architecture
- Use Dynamic wallet (not Reown/RainbowKit) per user requirement

## References

- Story Protocol Docs: https://docs.story.foundation/
- Story Protocol SDK: https://docs.story.foundation/developers/typescript-sdk/overview
- Story Protocol React Guide: https://docs.story.foundation/developers/react-guide/overview
- Dynamic Wallet: https://docs.dynamic.xyz/
- Pinata SDK: https://docs.pinata.cloud/
- Ceramic Network: https://developers.ceramic.network/

## Progress Tracking

- [ ] Phase 1: Dependencies & Configuration
- [ ] Phase 2: Wallet Integration
- [ ] Phase 3: Seller Onboarding
- [ ] Phase 4: Product Listing & IP Minting
- [ ] Phase 5: Seller Dashboard
- [ ] Phase 6: Routing & Navigation
- [ ] Phase 7: Data Management
- [ ] Phase 8: UI/UX Enhancements
- [ ] Phase 9: Testing & Demo Prep

