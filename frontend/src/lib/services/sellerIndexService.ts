import { getAllSellers, getSellerProfile, type SellerProfile } from './sellerProfileService';

/**
 * Seller Index Service
 * 
 * Provides querying and searching functionality for sellers
 */

export interface SellerSearchFilters {
  query?: string; // Search by name or location
  location?: string;
  isVerified?: boolean;
  category?: string; // Filter by product category
}

/**
 * Search sellers by query string
 * Searches in name and location fields
 * 
 * @param query - Search query string
 * @param filters - Additional filters
 * @returns Array of matching seller profiles
 */
export async function searchSellers(
  query: string,
  filters?: Omit<SellerSearchFilters, 'query'>
): Promise<SellerProfile[]> {
  const allSellers = await getAllSellers({
    isVerified: filters?.isVerified,
    location: filters?.location,
  });
  
  if (!query) {
    return allSellers;
  }
  
  const lowerQuery = query.toLowerCase();
  return allSellers.filter(
    (seller) =>
      seller.name.toLowerCase().includes(lowerQuery) ||
      seller.location?.toLowerCase().includes(lowerQuery) ||
      seller.bio?.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get sellers by location
 * 
 * @param location - Location to filter by
 * @returns Array of sellers in that location
 */
export async function getSellersByLocation(
  location: string
): Promise<SellerProfile[]> {
  return getAllSellers({ location });
}

/**
 * Get sellers by category
 * Note: This requires querying products and then getting sellers
 * Will be implemented once Product model is set up
 * 
 * @param category - Product category
 * @returns Array of sellers with products in that category
 */
export async function getSellersByCategory(
  _category: string
): Promise<SellerProfile[]> {
  // TODO: Implement once Product model is available
  // Query products by category, then get unique sellers
  console.warn('getSellersByCategory not yet implemented - requires Product model');
  return [];
}

/**
 * Get seller statistics
 * 
 * @param walletAddress - Seller's wallet address
 * @returns Seller statistics object
 */
export interface SellerStats {
  walletAddress: string;
  name: string;
  isVerified: boolean;
  productsCount: number;
  salesCount: number;
  totalRevenue: number;
  averageRating: number;
  verificationBadgeIpId?: string;
}

export async function getSellerStats(
  walletAddress: string
): Promise<SellerStats | null> {
  const profile = await getSellerProfile(walletAddress);
  if (!profile) {
    return null;
  }
  
  // TODO: Query products and orders once those models are available
  // For now, return basic stats
  return {
    walletAddress: profile.walletAddress,
    name: profile.name,
    isVerified: profile.isVerified || false,
    productsCount: 0, // TODO: Query products by sellerWalletAddress
    salesCount: 0, // TODO: Query orders by sellerWalletAddress
    totalRevenue: 0, // TODO: Sum order values
    averageRating: 0, // TODO: Calculate from reviews
    verificationBadgeIpId: profile.verificationBadgeIpId,
  };
}

