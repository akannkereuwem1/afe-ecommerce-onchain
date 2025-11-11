import { StoryClient, aeneid } from "@story-protocol/core-sdk";
import type { StoryConfig } from "@story-protocol/core-sdk";
import { custom } from "viem";
import { useWalletClient } from "wagmi";

/**
 * Initialize Story Protocol client with Dynamic wallet
 * This should be called within a React component that has access to wagmi hooks
 */
export function useStoryClient() {
  const { data: walletClient } = useWalletClient();

  const getStoryClient = async (): Promise<StoryClient> => {
    if (!walletClient) {
      throw new Error("Wallet not connected");
    }

    const config: StoryConfig = {
      wallet: walletClient,
      transport: custom(walletClient.transport),
      chainId: "aeneid",
    };

    return StoryClient.newClient(config);
  };

  return { getStoryClient, walletClient };
}

/**
 * Create a Story client instance (for use outside React components)
 * Requires a wallet client from wagmi
 */
export function createStoryClient(walletClient: any): StoryClient {
  const config: StoryConfig = {
    wallet: walletClient,
    transport: custom(walletClient.transport),
    chainId: "aeneid",
  };

  return StoryClient.newClient(config);
}

// Story Protocol constants
export const STORY_CHAIN_ID = import.meta.env.VITE_STORY_CHAIN_ID || "aeneid";

// Note: SPG NFT Contract should be created per seller using createNFTCollection()
// There is no public SPG NFT contract - each seller creates their own collection
// See: https://docs.story.foundation/sdk-reference/nftclient
export { aeneid };

