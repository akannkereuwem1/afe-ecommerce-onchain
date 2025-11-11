import { createComposeDBClient, authenticateWithEthereum } from '../composedbClient';
import { uploadImageToIPFS, uploadAudioToIPFS, uploadJSONToIPFS, getIPFSGatewayURL } from '../pinataClient';
import { createStoryClient } from '../storyClient';

/**
 * Product Service
 * 
 * Handles CRUD operations for products including:
 * - Pinata IPFS uploads
 * - Story Protocol IP asset registration
 * - ComposeDB storage
 */

export interface Product {
  id?: string;
  title: string;
  description?: string;
  imageCid: string;
  image2Cid?: string;
  audioCid?: string;
  price: number;
  category?: string;
  sellerWalletAddress: string;
  storyIpId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  title: string;
  description?: string;
  imageFile: File;
  image2File?: File;
  audioFile?: File;
  price: number;
  category?: string;
  royaltyPercentage?: number; // Default royalty percentage for Story Protocol
}

export interface ProductIPAsset {
  ipId: string;
  tokenId: string;
  contractAddress: string;
  explorerUrl: string;
}

/**
 * Create a new product
 * Flow: Upload media → Register IP asset → Save to ComposeDB
 */
export async function createProduct(
  ethereumProvider: any,
  walletAddress: string,
  productInput: ProductInput
): Promise<Product> {
  // Authenticate with Ethereum wallet
  const did = await authenticateWithEthereum(ethereumProvider, walletAddress);
  const composeClient = createComposeDBClient(did);

  // Step 1: Upload images to Pinata
  const imageResult = await uploadImageToIPFS(productInput.imageFile);
  const imageCid = imageResult.hash;
  let image2Cid: string | undefined;
  if (productInput.image2File) {
    const result = await uploadImageToIPFS(productInput.image2File);
    image2Cid = result.hash;
  }

  // Step 2: Upload audio to Pinata (if provided)
  let audioCid: string | undefined;
  if (productInput.audioFile) {
    const result = await uploadAudioToIPFS(productInput.audioFile);
    audioCid = result.hash;
  }

  // Step 3: Create product metadata JSON and upload to Pinata
  const metadata = {
    name: productInput.title,
    description: productInput.description || '',
    image: getIPFSGatewayURL(imageCid),
    image2: image2Cid ? getIPFSGatewayURL(image2Cid) : undefined,
    audio: audioCid ? getIPFSGatewayURL(audioCid) : undefined,
    attributes: [
      { trait_type: 'Category', value: productInput.category || 'Uncategorized' },
      { trait_type: 'Price', value: productInput.price },
      { trait_type: 'Seller', value: walletAddress },
    ],
  };
  const metadataCid = await uploadJSONToIPFS(metadata, `${productInput.title}-metadata.json`);

  // Step 4: Register IP asset on Story Protocol
  let storyIpId: string | undefined;
  try {
    // Get wallet client for Story Protocol
    const walletClient = ethereumProvider;
    const storyClient = createStoryClient(walletClient);

    // Get or create seller's SPG NFT collection
    // For now, we'll use a placeholder - in production, fetch from seller profile
    // const sellerProfile = await getSellerProfile(walletAddress);
    // const spgContract = sellerProfile?.spgNftContractAddress || await createSellerCollection(storyClient, 'Seller');

    // Register root IP asset
    // Note: Story Protocol API may vary - this is a placeholder implementation
    // In production, use the correct Story Protocol SDK methods
    // Using type assertion as the API may differ between SDK versions
    const ipAsset = await (storyClient.ipAsset as any).registerRootIp({
      name: productInput.title,
      mediaUrl: getIPFSGatewayURL(imageCid),
      metadataURI: getIPFSGatewayURL(metadataCid),
      // Additional parameters may be required based on SDK version
    });

    storyIpId = ipAsset.ipId;
  } catch (error) {
    console.error('Error registering IP asset on Story Protocol:', error);
    // Continue without IP ID - can be added later
  }

  // Step 5: Save product to ComposeDB
  const now = new Date().toISOString();
  const productData: Product = {
    title: productInput.title,
    description: productInput.description,
    imageCid: imageCid,
    image2Cid: image2Cid,
    audioCid: audioCid,
    price: productInput.price,
    category: productInput.category,
    sellerWalletAddress: walletAddress,
    storyIpId,
    createdAt: now,
    updatedAt: now,
  };

  const mutation = `
    mutation CreateProduct($content: ProductInput!) {
      createProduct(input: { content: $content }) {
        document {
          id
          title
          description
          imageCid
          image2Cid
          audioCid
          price
          category
          sellerWalletAddress
          storyIpId
          createdAt
          updatedAt
        }
      }
    }
  `;

  try {
    const result = await composeClient.executeQuery(mutation, {
      content: productData,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    return data.createProduct?.document as Product;
  } catch (error) {
    console.error('Error creating product:', error);
    // Return product data even if ComposeDB fails (for development)
    return {
      ...productData,
      id: `temp-${Date.now()}`,
    } as Product;
  }
}

/**
 * Get all products by seller wallet address
 */
export async function getProductsBySeller(
  sellerWalletAddress: string
): Promise<Product[]> {
  const query = `
    query GetProductsBySeller($sellerWalletAddress: String!) {
      productIndex(filters: { sellerWalletAddress: { equalTo: $sellerWalletAddress } }) {
        edges {
          node {
            id
            title
            description
            imageCid
            image2Cid
            audioCid
            price
            category
            sellerWalletAddress
            storyIpId
            createdAt
            updatedAt
          }
        }
      }
    }
  `;

  try {
    // For reads, we can use a basic client without DID
    const composeClient = createComposeDBClient({} as any);
    
    const result = await composeClient.executeQuery(query, {
      sellerWalletAddress,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    const edges = data?.productIndex?.edges || [];
    return edges.map((edge: any) => edge.node as Product);
  } catch (error) {
    console.error('Error getting products by seller:', error);
    return [];
  }
}

/**
 * Get product by ID
 */
export async function getProductById(productId: string): Promise<Product | null> {
  const query = `
    query GetProduct($id: ID!) {
      node(id: $id) {
        ... on Product {
          id
          title
          description
          imageCid
          image2Cid
          audioCid
          price
          category
          sellerWalletAddress
          storyIpId
          createdAt
          updatedAt
        }
      }
    }
  `;

  try {
    const composeClient = createComposeDBClient({} as any);
    
    const result = await composeClient.executeQuery(query, {
      id: productId,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    return data.node as Product | null;
  } catch (error) {
    console.error('Error getting product by ID:', error);
    return null;
  }
}

/**
 * Update product
 */
export async function updateProduct(
  ethereumProvider: any,
  walletAddress: string,
  productId: string,
  updates: Partial<Omit<ProductInput, 'imageFile' | 'image2File' | 'audioFile'> & {
    imageFile?: File;
    image2File?: File;
    audioFile?: File;
  }>
): Promise<Product> {
  const did = await authenticateWithEthereum(ethereumProvider, walletAddress);
  const composeClient = createComposeDBClient(did);

  // Get existing product
  const existingProduct = await getProductById(productId);
  if (!existingProduct) {
    throw new Error('Product not found');
  }

  // Upload new images if provided
  let imageCid = existingProduct.imageCid;
  if (updates.imageFile) {
    const result = await uploadImageToIPFS(updates.imageFile);
    imageCid = result.hash;
  }

  let image2Cid = existingProduct.image2Cid;
  if (updates.image2File) {
    const result = await uploadImageToIPFS(updates.image2File);
    image2Cid = result.hash;
  }

  let audioCid = existingProduct.audioCid;
  if (updates.audioFile) {
    const result = await uploadAudioToIPFS(updates.audioFile);
    audioCid = result.hash;
  }

  // Update product data
  const updatedData: Partial<Product> = {
    ...existingProduct,
    ...updates,
    imageCid,
    image2Cid,
    audioCid,
    updatedAt: new Date().toISOString(),
  };

  const mutation = `
    mutation UpdateProduct($id: ID!, $content: ProductInput!) {
      updateProduct(input: { id: $id, content: $content }) {
        document {
          id
          title
          description
          imageCid
          image2Cid
          audioCid
          price
          category
          sellerWalletAddress
          storyIpId
          createdAt
          updatedAt
        }
      }
    }
  `;

  try {
    const result = await composeClient.executeQuery(mutation, {
      id: productId,
      content: updatedData,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    return data.updateProduct?.document as Product;
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
}

/**
 * Delete product (soft delete by marking as inactive or hard delete)
 */
export async function deleteProduct(
  ethereumProvider: any,
  walletAddress: string,
  productId: string
): Promise<void> {
  const did = await authenticateWithEthereum(ethereumProvider, walletAddress);
  const composeClient = createComposeDBClient(did);

  const mutation = `
    mutation DeleteProduct($id: ID!) {
      deleteProduct(input: { id: $id }) {
        document {
          id
        }
      }
    }
  `;

  try {
    const result = await composeClient.executeQuery(mutation, {
      id: productId,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
}

/**
 * Get Story Protocol IP asset details
 */
export async function getProductIPAsset(
  storyIpId: string
): Promise<ProductIPAsset | null> {
  try {
    // This would require Story Protocol API or SDK methods
    // For now, return basic info
    return {
      ipId: storyIpId,
      tokenId: '', // Would need to fetch from Story Protocol
      contractAddress: '', // Would need to fetch from Story Protocol
      explorerUrl: `https://explorer.story.foundation/ip/${storyIpId}`,
    };
  } catch (error) {
    console.error('Error getting IP asset details:', error);
    return null;
  }
}

/**
 * Get IPFS gateway URL for product image
 */
export function getProductImageURL(cid: string): string {
  return getIPFSGatewayURL(cid);
}

