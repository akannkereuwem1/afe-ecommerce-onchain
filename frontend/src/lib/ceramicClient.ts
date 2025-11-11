import { CeramicClient } from "@ceramicnetwork/http-client";

/**
 * Ceramic Node URL Configuration
 * 
 * Based on Ceramic documentation review:
 * - The URL `https://ceramic-clay.3boxlabs.com` is deprecated and no longer available
 * - Ceramic does not provide public RPC endpoints - you must run your own node or use a third-party provider
 * - For local development: `http://localhost:7007` (default)
 * - For production: Run your own Ceramic node or use services like Hirenodes
 * 
 * To run a local Ceramic node:
 * ```bash
 * npm install -g @ceramicnetwork/cli
 * ceramic daemon
 * ```
 * 
 * Reference: https://developers.ceramic.network/docs/run/nodes/overview/
 */
const CERAMIC_NODE_URL = 
  import.meta.env.VITE_CERAMIC_NODE_URL || 
  "http://localhost:7007"; // Default to local node for development

/**
 * Initialize Ceramic HTTP client
 * 
 * NOTE: This is the basic Ceramic client. For ComposeDB functionality (GraphQL queries, data models),
 * you need to also set up:
 * 1. @composedb/client - For ComposeDB GraphQL client
 * 2. @composedb/devtools - For composite management
 * 3. Composite definitions - GraphQL schemas for your data models
 * 4. DID authentication - Link wallet to DID for write operations
 * 
 * See CERAMIC_COMPOSEDB_ANALYSIS.md for full implementation plan.
 * 
 * Reference: https://developers.ceramic.network/docs/composedb/getting-started/
 */
export const ceramicClient = new CeramicClient(CERAMIC_NODE_URL);

/**
 * Get Ceramic client instance
 */
export function getCeramicClient(): CeramicClient {
  return ceramicClient;
}

/**
 * Check if Ceramic client is connected
 */
export async function isCeramicConnected(): Promise<boolean> {
  try {
    await ceramicClient.getSupportedChains();
    return true;
  } catch (error) {
    return false;
  }
}

