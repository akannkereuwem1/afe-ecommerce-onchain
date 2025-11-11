import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { useWalletClient } from "wagmi";
import { MapPin, Upload, Check, Wallet } from "lucide-react";
import { uploadFileToIPFS } from "../lib/pinataClient";
import { createSellerProfile } from "../lib/services/sellerProfileService";
import { useStoryClient } from "../lib/storyClient";
import { createSellerCollection } from "../lib/story/createCollection";

const SellerOnboard = () => {
  const navigate = useNavigate();
  const { isConnected, connectWallet, address } = useWallet();
  const { data: walletClient } = useWalletClient();
  const { getStoryClient } = useStoryClient();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ name?: string; location?: string; bio?: string }>({});
  
  const steps = [
    { number: 1, label: "Wallet Connected" },
    { number: 2, label: "Profile Setup" },
    { number: 3, label: "Verification" },
  ];
  
  // Form state
  const [profile, setProfile] = useState({
    name: "",
    location: "",
    bio: "",
    verificationVideo: null as File | null,
  });

  // Create preview URL for video
  useEffect(() => {
    if (profile.verificationVideo) {
      const url = URL.createObjectURL(profile.verificationVideo);
      setVideoPreviewUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setVideoPreviewUrl(null);
    }
  }, [profile.verificationVideo]);

  const handleInputChange = (field: string, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("video/")) {
      alert("Please select a valid video file");
      return;
    }

    // Validate file size (100MB max)
    const maxSize = 100 * 1024 * 1024; // 100MB in bytes
    if (file.size > maxSize) {
      alert("Video file size must be less than 100MB");
      return;
    }

    setProfile((prev) => ({ ...prev, verificationVideo: file }));
  };

  const handleContinue = () => {
    if (step === 1) {
      setStep(2);
      setErrors({}); // Clear any errors
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (!isConnected) {
      await connectWallet();
      return;
    }

    setLoading(true);
    try {
      // Step 2: Create profile
      if (step === 2) {
        // Validate form - trim whitespace
        const trimmedName = profile.name.trim();
        const trimmedLocation = profile.location.trim();
        const trimmedBio = profile.bio.trim();
        
        const newErrors: { name?: string; location?: string; bio?: string } = {};
        
        if (!trimmedName) {
          newErrors.name = "Business name is required";
        }
        if (!trimmedLocation) {
          newErrors.location = "Location is required";
        }
        if (!trimmedBio) {
          newErrors.bio = "Bio is required";
        }
        
        if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors);
          setLoading(false);
          return;
        }
        
        // Clear errors
        setErrors({});
        
        // Update profile with trimmed values
        setProfile((prev) => ({
          ...prev,
          name: trimmedName,
          location: trimmedLocation,
          bio: trimmedBio,
        }));
        
        // Move to next step
        setStep(3);
        setLoading(false);
        return;
      }

      // Step 3: Upload verification video and create profile
      if (step === 3) {
        if (!profile.verificationVideo) {
          alert("Please upload a verification video");
          setLoading(false);
          return;
        }

        if (!address || !walletClient) {
          alert("Wallet not connected. Please connect your wallet.");
          setLoading(false);
          return;
        }

        // Upload video to Pinata
        const videoHash = await uploadFileToIPFS(
          profile.verificationVideo,
          "verification-video.mp4"
        );

        // Create SPG NFT collection on Story Protocol
        let spgNftContractAddress: string | undefined;
        try {
          const storyClient = await getStoryClient();
          spgNftContractAddress = await createSellerCollection(
            storyClient,
            profile.name
          );
          console.log("SPG NFT collection created:", spgNftContractAddress);
        } catch (error) {
          console.error("Error creating SPG NFT collection:", error);
          // Continue without SPG address - can be added later
        }

        // Get Ethereum provider from wallet client
        const ethereumProvider = walletClient.transport?.value?.provider || 
                                (window as any).ethereum;

        // Create seller profile on ComposeDB
        try {
          await createSellerProfile(
            ethereumProvider,
            address,
            {
              name: profile.name,
              location: profile.location,
              bio: profile.bio,
              verificationVideoCid: videoHash,
              spgNftContractAddress,
            }
          );
          console.log("Seller profile created successfully");
        } catch (error) {
          console.error("Error creating seller profile:", error);
          // For now, continue even if ComposeDB fails (until composite is deployed)
          // In production, this should show an error to the user
          alert("Profile created but ComposeDB integration pending. You can still access the dashboard.");
        }
        
        // Redirect to dashboard
        navigate("/seller/dashboard");
      }
    } catch (error) {
      console.error("Error during onboarding:", error);
      alert("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  // Step 1: Wallet connection
  if (!isConnected) {
    return (
      <div className="min-h-screen bg-bglight dark:bg-bgdark flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg text-center">
          <h1 className="font-display text-3xl font-bold text-black dark:text-white mb-4">
            Connect Your Wallet
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            To become a seller on Àfè, please connect your wallet first.
          </p>
          <button
            onClick={connectWallet}
            className="w-full bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-display font-semibold transition-colors"
          >
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((stepInfo, index) => (
              <div key={stepInfo.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-display font-bold transition-colors ${
                      step >= stepInfo.number
                        ? "bg-primary text-white"
                        : "bg-gray-200 dark:bg-gray-700 text-gray-500"
                    }`}
                  >
                    {step > stepInfo.number ? <Check className="h-5 w-5" /> : stepInfo.number}
                  </div>
                  <span
                    className={`text-xs mt-2 font-display ${
                      step >= stepInfo.number
                        ? "text-primary font-semibold"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {stepInfo.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 -mt-5 ${
                      step > stepInfo.number ? "bg-primary" : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg">
          {step === 1 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Wallet className="h-8 w-8 text-primary" />
              </div>
              <h2 className="font-display text-2xl font-bold text-black dark:text-white mb-4">
                Wallet Connected!
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                Your wallet is connected and ready.
              </p>
              {address && (
                <p className="text-sm text-gray-500 dark:text-gray-400 font-mono mb-6">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </p>
              )}
              <p className="text-gray-600 dark:text-gray-400">
                Let's set up your seller profile to get started.
              </p>
            </div>
          )}

          {step === 2 && (
            <>
              <h2 className="font-display text-2xl font-bold text-black dark:text-white mb-6">
                Create Your Profile
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => {
                      handleInputChange("name", e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 ${
                      errors.name
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-300 dark:border-gray-600 focus:ring-primary"
                    }`}
                    placeholder="e.g., Ada Crafts"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-500">{errors.name}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Location *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      value={profile.location}
                      onChange={(e) => {
                        handleInputChange("location", e.target.value);
                        if (errors.location) setErrors((prev) => ({ ...prev, location: undefined }));
                      }}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 ${
                        errors.location
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 dark:border-gray-600 focus:ring-primary"
                      }`}
                      placeholder="e.g., Uyo, Akwa Ibom"
                    />
                  </div>
                  {errors.location && (
                    <p className="mt-1 text-sm text-red-500">{errors.location}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bio *
                  </label>
                  <textarea
                    value={profile.bio}
                    onChange={(e) => {
                      handleInputChange("bio", e.target.value);
                      if (errors.bio) setErrors((prev) => ({ ...prev, bio: undefined }));
                    }}
                    rows={4}
                    className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 ${
                      errors.bio
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-300 dark:border-gray-600 focus:ring-primary"
                    }`}
                    placeholder="Tell us about your craft and what makes it special..."
                  />
                  {errors.bio && (
                    <p className="mt-1 text-sm text-red-500">{errors.bio}</p>
                  )}
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <h2 className="font-display text-2xl font-bold text-black dark:text-white mb-3">
                  Verify Your Identity
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  Upload a short video (max 2 minutes) showing yourself and your craft.
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This helps us verify you're an authentic artisan.
                </p>
              </div>

              <div className="space-y-4">
                {profile.verificationVideo ? (
                  <div className="border-2 border-primary/20 rounded-lg p-6 bg-primary/5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Upload className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-black dark:text-white">
                            {profile.verificationVideo.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {(profile.verificationVideo.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          if (videoPreviewUrl) {
                            URL.revokeObjectURL(videoPreviewUrl);
                            setVideoPreviewUrl(null);
                          }
                          setProfile((prev) => ({ ...prev, verificationVideo: null }));
                        }}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        aria-label="Remove video"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    {profile.verificationVideo && videoPreviewUrl && (
                      <video
                        src={videoPreviewUrl}
                        controls
                        className="w-full rounded-lg max-h-64 bg-black"
                      >
                        Your browser does not support the video tag.
                      </video>
                    )}
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-12 text-center hover:border-primary/50 transition-colors">
                    <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-2 font-medium">
                      Choose a video file to upload
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                      Maximum file size: 100MB • Supported formats: MP4, MOV, AVI
                    </p>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoUpload}
                      className="hidden"
                      id="video-upload"
                    />
                    <label
                      htmlFor="video-upload"
                      className="cursor-pointer inline-block bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-display font-semibold transition-colors"
                    >
                      Choose Video File
                    </label>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 mt-8">
            {step > 1 && (
              <button
                onClick={() => {
                  setStep(step - 1);
                  setErrors({}); // Clear errors when going back
                }}
                className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg font-display font-semibold text-black dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Back
              </button>
            )}
            <button
              onClick={handleContinue}
              disabled={loading}
              className="flex-1 bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-display font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Processing..." : step === 3 ? "Complete Setup" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerOnboard;

