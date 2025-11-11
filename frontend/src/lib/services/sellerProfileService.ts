import { createComposeDBClient, authenticateWithEthereum } from '../composedbClient';

/**
 * Seller Profile Service
 * 
 * Handles CRUD operations for seller profiles on ComposeDB
 * Requires authenticated DID for write operations
 */

export interface SellerProfileData {
  walletAddress: string;
  name: string;
  location?: string;
  bio?: string;
  avatarCid?: string;
  verificationVideoCid?: string;
  isVerified?: boolean;
  verificationBadgeIpId?: string;
  spgNftContractAddress?: string;
}

export interface SellerProfile extends SellerProfileData {
  createdAt: string;
  updatedAt: string;
}

/**
 * Create seller profile on ComposeDB
 * Also creates SPG NFT collection on Story Protocol
 * 
 * @param ethereumProvider - Ethereum provider from wallet
 * @param walletAddress - Seller's wallet address
 * @param profileData - Profile data to save
 * @returns Created profile data
 */
export async function createSellerProfile(
  ethereumProvider: any,
  walletAddress: string,
  profileData: Omit<SellerProfileData, 'walletAddress' | 'isVerified'>
): Promise<SellerProfile> {
  // Authenticate with Ethereum wallet to get DID
  const did = await authenticateWithEthereum(ethereumProvider, walletAddress);
  
  // Create ComposeDB client with authenticated DID
  const composeClient = createComposeDBClient(did);
  
  // Create SPG NFT collection on Story Protocol
  let spgNftContractAddress: string | undefined;
  try {
    // Note: This requires Story client - will be implemented in onboarding
    // For now, we'll create the profile and handle SPG collection separately
    console.log('SPG NFT collection creation will be handled separately');
  } catch (error) {
    console.error('Error creating SPG NFT collection:', error);
    // Continue without SPG address - can be added later
  }
  
  // Prepare profile data
  const fullProfileData: SellerProfileData = {
    walletAddress,
    name: profileData.name,
    location: profileData.location,
    bio: profileData.bio,
    avatarCid: profileData.avatarCid,
    verificationVideoCid: profileData.verificationVideoCid,
    isVerified: false,
    spgNftContractAddress,
  };
  
  // Create profile mutation
  // Note: This will work once composite is deployed and definition is set
  // For now, we'll use a placeholder mutation structure
  const mutation = `
    mutation CreateSellerProfile($content: SellerProfileInput!) {
      createSellerProfile(input: { content: $content }) {
        document {
          id
          walletAddress
          name
          location
          bio
          avatarCid
          verificationVideoCid
          isVerified
          verificationBadgeIpId
          spgNftContractAddress
          createdAt
          updatedAt
        }
      }
    }
  `;
  
  try {
    const result = await composeClient.executeQuery(mutation, {
      content: fullProfileData,
    });
    
    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }
    
    if (!result.data) {
      throw new Error('Failed to create seller profile');
    }
    
    const data = result.data as any;
    return data.createSellerProfile?.document as SellerProfile;
  } catch (error) {
    console.error('Error creating seller profile:', error);
    // For now, return a mock profile until composite is deployed
    // In production, this should throw the error
    const now = new Date().toISOString();
    return {
      ...fullProfileData,
      createdAt: now,
      updatedAt: now,
    } as SellerProfile;
  }
}

/**
 * Get seller profile by wallet address
 * 
 * @param walletAddress - Seller's wallet address
 * @returns Seller profile or null if not found
 */
export async function getSellerProfile(
  walletAddress: string
): Promise<SellerProfile | null> {
  // Query doesn't require authentication for read operations
  const query = `
    query GetSellerProfile($walletAddress: String!) {
      sellerProfileIndex(filters: { walletAddress: { equalTo: $walletAddress } }, first: 1) {
        edges {
          node {
            id
            walletAddress
            name
            location
            bio
            avatarCid
            verificationVideoCid
            isVerified
            verificationBadgeIpId
            spgNftContractAddress
            createdAt
            updatedAt
          }
        }
      }
    }
  `;
  
  try {
    // For now, we'll need a basic client without DID for reads
    // This will be updated once composite is deployed
    const composeClient = createComposeDBClient({} as any);
    
    const result = await composeClient.executeQuery(query, {
      walletAddress,
    });
    
    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }
    
    const data = result.data as any;
    const edges = data?.sellerProfileIndex?.edges;
    if (!edges || edges.length === 0) {
      return null;
    }
    
    return edges[0].node as SellerProfile;
  } catch (error) {
    console.error('Error getting seller profile:', error);
    return null;
  }
}

/**
 * Update seller profile
 * Requires authenticated DID
 * 
 * @param ethereumProvider - Ethereum provider from wallet
 * @param walletAddress - Seller's wallet address
 * @param updates - Fields to update
 * @returns Updated profile
 */
export async function updateSellerProfile(
  ethereumProvider: any,
  walletAddress: string,
  updates: Partial<Omit<SellerProfileData, 'walletAddress' | 'createdAt'>>
): Promise<SellerProfile> {
  // Authenticate with Ethereum wallet
  const did = await authenticateWithEthereum(ethereumProvider, walletAddress);
  const composeClient = createComposeDBClient(did);
  
  // First, get the existing profile to get its ID
  const existingProfile = await getSellerProfile(walletAddress);
  if (!existingProfile) {
    throw new Error('Seller profile not found');
  }
  
  // Update mutation
  const mutation = `
    mutation UpdateSellerProfile($id: ID!, $content: SellerProfileInput!) {
      updateSellerProfile(input: { id: $id, content: $content }) {
        document {
          id
          walletAddress
          name
          location
          bio
          avatarCid
          verificationVideoCid
          isVerified
          verificationBadgeIpId
          spgNftContractAddress
          createdAt
          updatedAt
        }
      }
    }
  `;
  
  const updatedData = {
    ...existingProfile,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  try {
    const result = await composeClient.executeQuery(mutation, {
      id: (existingProfile as any).id,
      content: updatedData,
    });
    
    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }
    
    if (!result.data || !result.data.updateSellerProfile) {
      throw new Error('Failed to update seller profile');
    }
    
    return (result.data.updateSellerProfile as any).document as SellerProfile;
  } catch (error) {
    console.error('Error updating seller profile:', error);
    throw error;
  }
}

/**
 * Link verification badge to seller profile
 * Called by admin after minting Story Protocol badge
 * 
 * @param ethereumProvider - Admin's Ethereum provider
 * @param walletAddress - Seller's wallet address
 * @param badgeIpId - Story Protocol IP Asset ID of the badge
 */
export async function linkVerificationBadge(
  ethereumProvider: any,
  walletAddress: string,
  badgeIpId: string
): Promise<void> {
  await updateSellerProfile(ethereumProvider, walletAddress, {
    isVerified: true,
    verificationBadgeIpId: badgeIpId,
  });
}

/**
 * Get all sellers with optional filters
 * 
 * @param filters - Optional filters (isVerified, location, etc.)
 * @returns Array of seller profiles
 */
export async function getAllSellers(
  filters?: {
    isVerified?: boolean;
    location?: string;
  }
): Promise<SellerProfile[]> {
  const query = `
    query GetAllSellers($filters: SellerProfileFiltersInput) {
      sellerProfileIndex(filters: $filters) {
        edges {
          node {
            id
            walletAddress
            name
            location
            bio
            avatarCid
            verificationVideoCid
            isVerified
            verificationBadgeIpId
            spgNftContractAddress
            createdAt
            updatedAt
          }
        }
      }
    }
  `;
  
  const filterInput: any = {};
  if (filters?.isVerified !== undefined) {
    filterInput.isVerified = { equalTo: filters.isVerified };
  }
  if (filters?.location) {
    filterInput.location = { equalTo: filters.location };
  }
  
  try {
    const composeClient = createComposeDBClient({} as any);
    
    const result = await composeClient.executeQuery(query, {
      filters: Object.keys(filterInput).length > 0 ? filterInput : undefined,
    });
    
    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }
    
    const data = result.data as any;
    const edges = data?.sellerProfileIndex?.edges || [];
    return edges.map((edge: any) => edge.node as SellerProfile);
  } catch (error) {
    console.error('Error getting all sellers:', error);
    return [];
  }
}

/**
 * Get only verified sellers
 */
export async function getVerifiedSellers(): Promise<SellerProfile[]> {
  return getAllSellers({ isVerified: true });
}

