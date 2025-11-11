import axios from "axios";

const PINATA_JWT = import.meta.env.VITE_PINATA_JWT;
const PINATA_GATEWAY = "https://gateway.pinata.cloud/ipfs/";

if (!PINATA_JWT) {
  console.warn("VITE_PINATA_JWT not set. IPFS uploads will fail.");
}

/**
 * Upload file to Pinata IPFS
 * @param file File object (image, audio, etc.)
 * @param fileName Optional file name
 * @returns IPFS hash (CID)
 */
export async function uploadFileToIPFS(
  file: File,
  fileName?: string
): Promise<string> {
  if (!PINATA_JWT) {
    throw new Error("Pinata JWT not configured");
  }

  const formData = new FormData();
  formData.append("file", file);
  
  if (fileName) {
    const metadata = JSON.stringify({ name: fileName });
    formData.append("pinataMetadata", metadata);
  }

  const options = JSON.stringify({
    cidVersion: 0,
  });
  formData.append("pinataOptions", options);

  try {
    const response = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      formData,
      {
        headers: {
          Authorization: `Bearer ${PINATA_JWT}`,
        },
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      }
    );

    return response.data.IpfsHash;
  } catch (error) {
    console.error("Error uploading file to Pinata:", error);
    throw error;
  }
}

/**
 * Upload JSON metadata to Pinata IPFS
 * @param jsonMetadata JSON object to upload
 * @param fileName Optional file name
 * @returns IPFS hash (CID)
 */
export async function uploadJSONToIPFS(
  jsonMetadata: any,
  fileName?: string
): Promise<string> {
  if (!PINATA_JWT) {
    throw new Error("Pinata JWT not configured");
  }

  try {
    const response = await axios.post(
      "https://api.pinata.cloud/pinning/pinJSONToIPFS",
      {
        pinataContent: jsonMetadata,
        pinataMetadata: fileName ? { name: fileName } : undefined,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${PINATA_JWT}`,
        },
      }
    );

    return response.data.IpfsHash;
  } catch (error) {
    console.error("Error uploading JSON to Pinata:", error);
    throw error;
  }
}

/**
 * Get IPFS gateway URL from hash
 * @param hash IPFS hash (CID)
 * @returns Full gateway URL
 */
export function getIPFSGatewayURL(hash: string): string {
  return `${PINATA_GATEWAY}${hash}`;
}

/**
 * Upload image file to IPFS
 * @param imageFile Image file
 * @returns IPFS hash and gateway URL
 */
export async function uploadImageToIPFS(imageFile: File): Promise<{
  hash: string;
  url: string;
}> {
  const hash = await uploadFileToIPFS(imageFile, imageFile.name);
  return {
    hash,
    url: getIPFSGatewayURL(hash),
  };
}

/**
 * Upload audio file to IPFS
 * @param audioFile Audio file
 * @returns IPFS hash and gateway URL
 */
export async function uploadAudioToIPFS(audioFile: File): Promise<{
  hash: string;
  url: string;
}> {
  const hash = await uploadFileToIPFS(audioFile, audioFile.name);
  return {
    hash,
    url: getIPFSGatewayURL(hash),
  };
}

