import { ComposeClient } from '@composedb/client';
import { DID } from 'dids';
import { EthereumAuthProvider } from '@ceramicnetwork/blockchain-utils-linking';
import { getResolver as getKeyResolver } from 'key-did-resolver';
import { ceramicClient } from './ceramicClient';

/**
 * ComposeDB Client Setup
 * 
 * This module provides ComposeDB client initialization with DID authentication.
 * ComposeDB requires DID authentication for write operations.
 * 
 * Reference: https://developers.ceramic.network/docs/composedb/guides/composedb-client/
 */

// Composite definition will be populated after composite deployment
// For now, we'll create a placeholder that can be updated once composite is deployed
let compositeDefinition: any = null;

/**
 * Create ComposeDB client instance
 * Requires authenticated DID for write operations
 * 
 * @param did - Authenticated DID instance (can be empty object for read-only)
 * @returns ComposeDB client instance
 */
export function createComposeDBClient(did: DID | any): ComposeClient {
  if (!compositeDefinition) {
    console.warn('Composite definition not set. Please deploy composite first.');
    // Return a client with empty definition - will need to be updated after composite deployment
  }

  return new ComposeClient({
    ceramic: ceramicClient as any, // Type assertion to handle version mismatch
    definition: compositeDefinition,
  });
}

/**
 * Authenticate with Ethereum wallet
 * Creates a DID from Ethereum wallet signature
 * 
 * @param ethereumProvider - Ethereum provider (from wallet)
 * @param address - Ethereum wallet address
 * @returns Authenticated DID instance
 */
export async function authenticateWithEthereum(
  ethereumProvider: any,
  address: string
): Promise<DID> {
  // Create Ethereum auth provider
  const authProvider = new EthereumAuthProvider(ethereumProvider, address);
  
  // Create DID resolver with key resolver
  const resolver = getKeyResolver();
  
  // Create and authenticate DID
  // Use type assertion to handle provider type mismatch
  const did = new DID({
    provider: authProvider as any,
    resolver,
  });
  
  await did.authenticate();
  
  return did;
}

/**
 * Set composite definition after deployment
 * This should be called after deploying the composite to Ceramic node
 * 
 * @param definition - Composite definition from deployment
 */
export function setCompositeDefinition(definition: any): void {
  compositeDefinition = definition;
}

/**
 * Get current composite definition
 */
export function getCompositeDefinition(): any {
  return compositeDefinition;
}

