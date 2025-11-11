import { useState, useEffect } from "react";
import { useWallet } from "../../context/WalletContext";
import { useWalletClient } from "wagmi";
import { useStoryClient } from "../../lib/storyClient";
import { getAllSellers, linkVerificationBadge, type SellerProfile } from "../../lib/services/sellerProfileService";
import { uploadJSONToIPFS, getIPFSGatewayURL } from "../../lib/pinataClient";
import { CheckCircle, XCircle, Play, Loader2 } from "lucide-react";

/**
 * Admin Verification Page
 * 
 * Allows admins to:
 * 1. View pending seller verification requests
 * 2. Watch verification videos
 * 3. Mint Story Protocol verification badges
 * 4. Mark sellers as verified
 */

const VerifySellers = () => {
  const { address, isConnected } = useWallet();
  const { data: walletClient } = useWalletClient();
  const { getStoryClient } = useStoryClient();
  const [pendingSellers, setPendingSellers] = useState<SellerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifyingSeller, setVerifyingSeller] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  useEffect(() => {
    if (isConnected) {
      loadPendingSellers();
    }
  }, [isConnected]);

  const loadPendingSellers = async () => {
    setLoading(true);
    try {
      const sellers = await getAllSellers({ isVerified: false });
      setPendingSellers(sellers);
    } catch (error) {
      console.error("Error loading pending sellers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySeller = async (seller: SellerProfile) => {
    if (!isConnected || !address || !walletClient || !seller.verificationVideoCid) {
      alert("Please connect your wallet to verify sellers");
      return;
    }

    setVerifyingSeller(seller.walletAddress);
    try {
      // 1. Create badge metadata
      const badgeMetadata = {
        title: `Verified Artisan - ${seller.name}`,
        description: `Verified seller on Àfè marketplace. Location: ${seller.location || 'N/A'}`,
        image: "https://via.placeholder.com/400x400/FF9815/FFFFFF?text=Verified+Artisan", // TODO: Use actual badge image
        attributes: [
          { trait_type: "Marketplace", value: "Àfè" },
          { trait_type: "Seller Name", value: seller.name },
          { trait_type: "Location", value: seller.location || "N/A" },
          { trait_type: "Verification Date", value: new Date().toISOString() },
        ],
      };

      // 2. Upload metadata to IPFS
      const metadataCid = await uploadJSONToIPFS(badgeMetadata, `badge-${seller.walletAddress}.json`);
      const metadataURI = getIPFSGatewayURL(metadataCid);

      // 3. Create IP metadata hash (keccak256 hash)
      // Note: In production, use proper keccak256 hashing
      // For now, we'll create a simple hash representation
      const metadataString = JSON.stringify(badgeMetadata);
      const metadataHash = `0x${Array.from(metadataString)
        .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
        .slice(0, 64)}` as `0x${string}`;

      // 4. Get Story Protocol client
      const storyClient = await getStoryClient();

      // 5. Mint verification badge as IP Asset
      // Note: This requires the seller's SPG NFT collection or a shared collection for badges
      // For now, we'll create a badge IP asset
      // If seller doesn't have SPG collection, we'll need to create one or use a shared badge collection
      if (!seller.spgNftContractAddress) {
        throw new Error("Seller SPG NFT collection not found. Cannot mint verification badge.");
      }

      const badgeResponse = await storyClient.ipAsset.registerIpAsset({
        nft: {
          type: "mint",
          spgNftContract: seller.spgNftContractAddress as `0x${string}`,
        },
        ipMetadata: {
          ipMetadataURI: metadataURI,
          ipMetadataHash: metadataHash as `0x${string}`,
          nftMetadataURI: metadataURI,
          nftMetadataHash: metadataHash as `0x${string}`,
        },
      });

      const badgeIpId = badgeResponse.ipId;
      console.log("Verification badge minted:", badgeIpId);

      // 6. Link badge to seller profile
      const ethereumProvider = walletClient.transport?.value?.provider || (window as any).ethereum;
      await linkVerificationBadge(ethereumProvider, seller.walletAddress, badgeIpId as string);

      // 7. Reload pending sellers
      await loadPendingSellers();
      
      alert(`Seller ${seller.name} has been verified successfully!`);
    } catch (error) {
      console.error("Error verifying seller:", error);
      alert("Failed to verify seller. Please try again.");
    } finally {
      setVerifyingSeller(null);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-bglight dark:bg-bgdark flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4 text-black dark:text-white">Admin Access Required</h2>
          <p className="text-gray-600 dark:text-gray-400">Please connect your wallet to access the admin panel.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-black dark:text-white">Verify Sellers</h1>

        {loading ? (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading pending sellers...</p>
          </div>
        ) : pendingSellers.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2 text-black dark:text-white">All Caught Up!</h2>
            <p className="text-gray-600 dark:text-gray-400">No pending seller verifications.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {pendingSellers.map((seller) => (
              <div
                key={seller.walletAddress}
                className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Seller Info */}
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2 text-black dark:text-white">
                      {seller.name}
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p className="text-gray-600 dark:text-gray-400">
                        <span className="font-medium">Wallet:</span>{" "}
                        <span className="font-mono">{seller.walletAddress}</span>
                      </p>
                      {seller.location && (
                        <p className="text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Location:</span> {seller.location}
                        </p>
                      )}
                      {seller.bio && (
                        <p className="text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Bio:</span> {seller.bio}
                        </p>
                      )}
                      {seller.verificationVideoCid && (
                        <div className="mt-4">
                          <button
                            onClick={() =>
                              setSelectedVideo(
                                selectedVideo === seller.verificationVideoCid
                                  ? null
                                  : seller.verificationVideoCid || null
                              )
                            }
                            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg transition-colors"
                          >
                            <Play className="h-4 w-4" />
                            {selectedVideo === seller.verificationVideoCid
                              ? "Hide Video"
                              : "View Verification Video"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Video Preview */}
                  {selectedVideo === seller.verificationVideoCid && seller.verificationVideoCid && (
                    <div className="md:w-96">
                      <video
                        src={getIPFSGatewayURL(seller.verificationVideoCid)}
                        controls
                        className="w-full rounded-lg"
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col gap-2 justify-center">
                    <button
                      onClick={() => handleVerifySeller(seller)}
                      disabled={verifyingSeller === seller.walletAddress || !seller.verificationVideoCid}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-display font-semibold"
                    >
                      {verifyingSeller === seller.walletAddress ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4" />
                          Verify Seller
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        // TODO: Implement reject functionality
                        alert("Reject functionality coming soon");
                      }}
                      className="flex items-center justify-center gap-2 px-6 py-3 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-display font-semibold"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifySellers;

