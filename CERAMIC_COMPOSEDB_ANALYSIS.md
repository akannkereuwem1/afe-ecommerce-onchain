# Ceramic/ComposeDB Implementation Analysis

**Date:** January 2025  
**Status:** Review & Recommendations

---

## Current Implementation Status

### ✅ What We Have
1. **Basic Ceramic HTTP Client** (`@ceramicnetwork/http-client@^6.4.0`)
   - ✅ Installed and configured
   - ✅ Basic client initialization
   - ✅ Connection check utility

2. **Node URL Configuration**
   - ✅ Defaults to `http://localhost:7007` (correct for local dev)
   - ✅ Environment variable support
   - ⚠️ Note: Old public URL deprecated

### ❌ What's Missing for ComposeDB

1. **ComposeDB Client Package**
   - Missing: `@composedb/client` - Required for ComposeDB GraphQL queries
   - Missing: `@composedb/devtools` - Required for composite management

2. **ComposeDB Setup**
   - Missing: Composite creation and deployment
   - Missing: GraphQL schema definitions
   - Missing: Model definitions for seller profiles/products

3. **Authentication/DID Setup**
   - Missing: DID authentication with wallet (Ethereum)
   - Missing: DID resolver configuration
   - Missing: Wallet-to-DID mapping

4. **Data Models**
   - Missing: Seller profile model
   - Missing: Product listing model
   - Missing: Messaging/order models

---

## Documentation Review Summary

### Key Findings from Ceramic Docs

#### 1. ComposeDB Architecture
- **ComposeDB** is built on Ceramic but requires additional setup
- Uses **GraphQL** for queries (not just HTTP client)
- Requires **composites** (collections of models) to be created and deployed
- Models are defined in `.graphql` files

**Reference:** [ComposeDB Getting Started](https://developers.ceramic.network/docs/composedb/getting-started)

#### 2. Node URLs
- **No public endpoints** - Must run local node or use third-party provider
- **Local development:** `http://localhost:7007` ✅ (We have this)
- **Production:** Run your own node or use services like Hirenodes
- Old URL `https://ceramic-clay.3boxlabs.com` is deprecated ❌

**Reference:** [Ceramic Nodes Overview](https://developers.ceramic.network/docs/run/nodes/overview/)

#### 3. Authentication
- ComposeDB requires **DID (Decentralized Identifier)** authentication
- Can authenticate with Ethereum wallets
- Need to create DID from wallet signature
- Dynamic wallet can provide DID capabilities

**Reference:** [ComposeDB Client Guide](https://developers.ceramic.network/docs/composedb/guides/composedb-client/)

#### 4. Quickstart Process
1. **Scaffold app:** `npx create-ceramic-app`
2. **Create composite:** Define models in `.graphql` files
3. **Deploy composite:** Upload to Ceramic node
4. **Compile composite:** Generate runtime code
5. **Use in app:** Query via GraphQL

**Reference:** [ComposeDB Quickstart](https://developers.ceramic.network/docs/composedb/getting-started/quickstart)

---

## Recommended Implementation Plan

### Phase 1: Install ComposeDB Packages

```bash
pnpm add @composedb/client @composedb/devtools @composedb/devtools-node
```

### Phase 2: Create Data Models

Create GraphQL schema files:

**`frontend/src/models/SellerProfile.graphql`**
```graphql
type SellerProfile @createModel(description: "Seller profile information") {
  name: String! @string(minLength: 1, maxLength: 100)
  location: String @string(maxLength: 200)
  bio: String @string(maxLength: 1000)
  avatarCid: String @string(maxLength: 200)
  verificationVideoCid: String @string(maxLength: 200)
  walletAddress: String! @string(minLength: 42, maxLength: 42)
  createdAt: DateTime!
}
```

**`frontend/src/models/Product.graphql`**
```graphql
type Product @createModel(description: "Product listing") {
  title: String! @string(minLength: 1, maxLength: 200)
  description: String @string(maxLength: 2000)
  imageCid: String! @string(maxLength: 200)
  image2Cid: String @string(maxLength: 200)
  audioCid: String @string(maxLength: 200)
  price: Float!
  sellerWalletAddress: String! @string(minLength: 42, maxLength: 42)
  storyIpId: String @string(maxLength: 200)
  createdAt: DateTime!
}
```

### Phase 3: Set Up ComposeDB Client

**`frontend/src/lib/composedbClient.ts`**
```typescript
import { ComposeClient } from '@composedb/client';
import { CeramicClient } from '@ceramicnetwork/http-client';
import { DID } from 'dids';
import { EthereumAuthProvider } from '@ceramicnetwork/blockchain-utils-linking';

// Initialize Ceramic client
const ceramic = new CeramicClient(import.meta.env.VITE_CERAMIC_NODE_URL || 'http://localhost:7007');

// Create ComposeDB client (requires composite runtime)
export function createComposeDBClient(did: DID): ComposeClient {
  return new ComposeClient({
    ceramic,
    definition: {
      // This will be populated after composite deployment
      // See: https://developers.ceramic.network/docs/composedb/guides/composedb-client/
    }
  });
}

// Authenticate with Ethereum wallet
export async function authenticateWithEthereum(
  ethereumProvider: any,
  address: string
): Promise<DID> {
  const authProvider = new EthereumAuthProvider(ethereumProvider, address);
  const did = new DID({ provider: authProvider, resolver: /* resolver */ });
  await did.authenticate();
  return did;
}
```

### Phase 4: Update Ceramic Client

**Current:** Basic HTTP client only  
**Needed:** ComposeDB client with authentication

---

## Action Items

### Immediate (Required for ComposeDB)
1. ✅ Install ComposeDB packages
2. ✅ Create GraphQL model definitions
3. ✅ Set up composite creation workflow
4. ✅ Implement DID authentication with Dynamic wallet
5. ✅ Create ComposeDB client wrapper

### Short-term (For Full Functionality)
1. Deploy composites to Ceramic node
2. Implement profile CRUD operations
3. Implement product listing CRUD operations
4. Set up messaging streams
5. Add encryption for sensitive data

### Long-term (Production Ready)
1. Set up production Ceramic node
2. Implement data indexing
3. Add caching layer
4. Performance optimization
5. Error handling & retry logic

---

## References

- [ComposeDB Getting Started](https://developers.ceramic.network/docs/composedb/getting-started)
- [ComposeDB Client Guide](https://developers.ceramic.network/docs/composedb/guides/composedb-client/)
- [ComposeDB Data Modeling](https://developers.ceramic.network/docs/composedb/guides/data-modeling/)
- [Model Catalog](https://developers.ceramic.network/docs/composedb/guides/data-modeling/model-catalog)
- [Composites Guide](https://developers.ceramic.network/docs/composedb/guides/data-modeling/composites)
- [Ceramic Nodes](https://developers.ceramic.network/docs/run/nodes/overview/)

---

## Conclusion

**Current Status:** We have basic Ceramic HTTP client setup, but we're missing the ComposeDB layer required for GraphQL queries and data models.

**Recommendation:** 
1. Install ComposeDB packages
2. Create GraphQL models for seller profiles and products
3. Set up DID authentication with Dynamic wallet
4. Deploy composites to local Ceramic node
5. Update implementation to use ComposeDB client instead of basic HTTP client

**Node URL:** ✅ Correctly set to `localhost:7007` for local development. For production, will need to run own node or use third-party provider.

