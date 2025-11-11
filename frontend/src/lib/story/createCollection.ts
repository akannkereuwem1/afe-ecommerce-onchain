import { StoryClient } from "@story-protocol/core-sdk";
import { zeroAddress } from "viem";

/**
 * Create seller's SPG NFT collection
 * Each seller should have their own collection
 * This should be called during seller onboarding or first product creation
 * 
 * @param client - Story Protocol client instance
 * @param sellerName - Name of the seller/business
 * @returns The SPG NFT contract address
 */
export async function createSellerCollection(
  client: StoryClient,
  sellerName: string
): Promise<string> {
  const collection = await client.nftClient.createNFTCollection({
    name: `${sellerName} Collection`,
    symbol: sellerName.substring(0, 4).toUpperCase().replace(/\s/g, ""),
    isPublicMinting: false, // Only seller can mint
    mintOpen: true,
    mintFeeRecipient: zeroAddress, // No mint fee
    contractURI: "",
  });

  if (!collection.spgNftContract) {
    throw new Error("Failed to create SPG NFT collection");
  }

  return collection.spgNftContract;
}

