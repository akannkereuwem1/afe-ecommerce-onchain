import { createStoryClient } from '../storyClient';

/**
 * Royalty Service
 * 
 * Handles royalty claims and queries from Story Protocol
 */

export interface Royalty {
  ipId: string;
  ipAssetName: string;
  claimableAmount: string; // Amount in $IP tokens (wei format)
  claimedAmount: string;
  claimable: boolean;
  lastClaimedAt?: string;
}

export interface RoyaltyClaim {
  id: string;
  ipId: string;
  amount: string;
  transactionHash: string;
  claimedAt: string;
  status: 'pending' | 'success' | 'failed';
}

export interface RoyaltyStats {
  totalClaimable: string;
  totalClaimed: string;
  claimableCount: number;
  ipBalance: string;
}

/**
 * Get claimable royalties for a seller
 * Queries Story Protocol for all IP assets owned by the seller
 */
export async function getClaimableRoyalties(
  walletClient: any,
  _sellerWalletAddress: string
): Promise<Royalty[]> {
  try {
    // const storyClient = createStoryClient(walletClient);

    // Query all IP assets owned by the seller
    // Note: This would require Story Protocol API methods
    // For now, we'll use a placeholder implementation
    
    // In production, this would query:
    // - All IP assets registered by sellerWalletAddress
    // - Check claimable revenue for each IP asset
    // - Return list of claimable royalties

    // Placeholder implementation
    const royalties: Royalty[] = [];
    
    // TODO: Implement actual Story Protocol queries
    // Example:
    // const ipAssets = await storyClient.ipAsset.getIpAssetsByOwner(sellerWalletAddress);
    // for (const ipAsset of ipAssets) {
    //   const revenue = await storyClient.royalty.getClaimableRevenue(ipAsset.ipId);
    //   if (revenue > 0) {
    //     royalties.push({
    //       ipId: ipAsset.ipId,
    //       ipAssetName: ipAsset.name,
    //       claimableAmount: revenue.toString(),
    //       claimedAmount: '0',
    //       claimable: true,
    //     });
    //   }
    // }

    return royalties;
  } catch (error) {
    console.error('Error getting claimable royalties:', error);
    return [];
  }
}

/**
 * Claim all claimable royalties
 * Executes Story Protocol's claimAllRevenue transaction
 */
export async function claimRoyalties(
  walletClient: any,
  _sellerWalletAddress: string
): Promise<{
  transactionHash: string;
  claimedAmount: string;
}> {
  try {
    const storyClient = createStoryClient(walletClient);

    // Claim all revenue for the seller
    // Note: Story Protocol API may vary - adjust based on SDK version
    const result = await storyClient.royalty.claimAllRevenue({} as any);

    if (!result.txHashes || result.txHashes.length === 0) {
      throw new Error('Transaction failed');
    }

    // Wait for transaction confirmation
    // In production, you'd wait for the transaction to be mined
    // For now, return immediately

    return {
      transactionHash: result.txHashes[0],
      claimedAmount: '0', // Would need to parse from transaction receipt
    };
  } catch (error) {
    console.error('Error claiming royalties:', error);
    throw error;
  }
}

/**
 * Claim royalties for a specific IP asset
 */
export async function claimRoyaltyForIP(
  walletClient: any,
  ipId: string
): Promise<{
  transactionHash: string;
  claimedAmount: string;
}> {
  try {
    const storyClient = createStoryClient(walletClient);

    // Note: Story Protocol API may vary - adjust based on SDK version
    const result = await storyClient.royalty.claimAllRevenue({
      ipId,
    } as any);

    if (!result.txHashes || result.txHashes.length === 0) {
      throw new Error('Transaction failed');
    }

    return {
      transactionHash: result.txHashes[0],
      claimedAmount: '0', // Would need to parse from transaction receipt
    };
  } catch (error) {
    console.error('Error claiming royalty for IP:', error);
    throw error;
  }
}

/**
 * Get royalty history (historical claims)
 * This would query on-chain events or a database
 */
export async function getRoyaltyHistory(
  sellerWalletAddress: string
): Promise<RoyaltyClaim[]> {
  // TODO: Implement royalty history query
  // This would query:
  // - On-chain events for claim transactions
  // - Or a database/indexer storing claim history
  
  return [];
}

/**
 * Get seller's $IP token balance
 */
export async function getIPBalance(
  _walletClient: any,
  _sellerWalletAddress: string
): Promise<string> {
  try {
    // Query $IP token balance from Story Protocol
    // The $IP token contract address would be from Story Protocol config
    // For now, return placeholder
    
    // TODO: Implement actual balance query
    // const ipTokenAddress = STORY_IP_TOKEN_ADDRESS;
    // const balance = await walletClient.readContract({
    //   address: ipTokenAddress,
    //   abi: ERC20_ABI,
    //   functionName: 'balanceOf',
    //   args: [sellerWalletAddress],
    // });
    // return balance.toString();

    return '0';
  } catch (error) {
    console.error('Error getting IP balance:', error);
    return '0';
  }
}

/**
 * Get royalty statistics
 */
export async function getRoyaltyStats(
  walletClient: any,
  sellerWalletAddress: string
): Promise<RoyaltyStats> {
  const claimableRoyalties = await getClaimableRoyalties(walletClient, sellerWalletAddress);
  const ipBalance = await getIPBalance(walletClient, sellerWalletAddress);
  const history = await getRoyaltyHistory(sellerWalletAddress);

  const totalClaimable = claimableRoyalties.reduce(
    (sum, r) => sum + BigInt(r.claimableAmount),
    BigInt(0)
  ).toString();

  const totalClaimed = history
    .filter((h) => h.status === 'success')
    .reduce((sum, h) => sum + BigInt(h.amount), BigInt(0))
    .toString();

  return {
    totalClaimable,
    totalClaimed,
    claimableCount: claimableRoyalties.filter((r) => r.claimable).length,
    ipBalance,
  };
}

/**
 * Format $IP amount from wei to readable format
 */
export function formatIPAmount(amount: string, decimals: number = 18): string {
  const bigIntAmount = BigInt(amount);
  const divisor = BigInt(10 ** decimals);
  const wholePart = bigIntAmount / divisor;
  const fractionalPart = bigIntAmount % divisor;
  
  if (fractionalPart === BigInt(0)) {
    return wholePart.toString();
  }
  
  const fractionalStr = fractionalPart.toString().padStart(decimals, '0');
  const trimmedFractional = fractionalStr.replace(/0+$/, '');
  
  return `${wholePart}.${trimmedFractional}`;
}

/**
 * Get Story Protocol explorer URL for an IP asset
 */
export function getIPAssetExplorerURL(ipId: string): string {
  return `https://explorer.story.foundation/ip/${ipId}`;
}

/**
 * Get transaction explorer URL
 */
export function getTransactionExplorerURL(txHash: string): string {
  // Story Protocol uses Aeneid testnet
  return `https://explorer.story.foundation/tx/${txHash}`;
}

