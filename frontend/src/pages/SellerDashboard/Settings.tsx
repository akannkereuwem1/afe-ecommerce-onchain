import { useState, useEffect } from 'react';
import { useWallet } from '../../context/WalletContext';
import {
  getSellerProfile,
  updateSellerProfile,
  type SellerProfile,
} from '../../lib/services/sellerProfileService';
import { uploadImageToIPFS } from '../../lib/pinataClient';
import { getIPFSGatewayURL } from '../../lib/pinataClient';
import { CheckCircle, Clock, Upload, User, MapPin, FileText } from 'lucide-react';

const Settings = () => {
  const { address, isConnected, primaryWallet, disconnectWallet } = useWallet();
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    bio: '',
  });

  useEffect(() => {
    if (isConnected && address) {
      loadProfile();
    }
  }, [isConnected, address]);

  const loadProfile = async () => {
    if (!address) return;
    
    setLoading(true);
    try {
      const sellerProfile = await getSellerProfile(address);
      if (sellerProfile) {
        setProfile(sellerProfile);
        setFormData({
          name: sellerProfile.name,
          location: sellerProfile.location || '',
          bio: sellerProfile.bio || '',
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!address || !primaryWallet?.connector) return;
    
    setSaving(true);
    try {
      await updateSellerProfile(primaryWallet.connector, address, {
        name: formData.name,
        location: formData.location,
        bio: formData.bio,
      });
      await loadProfile();
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !address || !primaryWallet?.connector) return;
    
    setUploadingAvatar(true);
    try {
      const result = await uploadImageToIPFS(file);
      await updateSellerProfile(primaryWallet.connector, address, {
        avatarCid: result.hash,
      });
      await loadProfile();
      alert('Avatar updated successfully!');
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('Failed to upload avatar. Please try again.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !address || !primaryWallet?.connector) return;
    
    setUploadingVideo(true);
    try {
      // Upload video to Pinata
      const { uploadFileToIPFS } = await import('../../lib/pinataClient');
      const cid = await uploadFileToIPFS(file);
      await updateSellerProfile(primaryWallet.connector, address, {
        verificationVideoCid: cid,
      });
      await loadProfile();
      alert('Verification video uploaded successfully!');
    } catch (error) {
      console.error('Error uploading video:', error);
      alert('Failed to upload video. Please try again.');
    } finally {
      setUploadingVideo(false);
    }
  };

  if (!isConnected || !address) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">
            Please connect your wallet to view settings.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">Settings</h2>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Profile Settings */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-black dark:text-white mb-4 flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile Settings
            </h3>

            <div className="space-y-4">
              {/* Avatar */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Avatar
                </label>
                <div className="flex items-center gap-4">
                  {profile?.avatarCid ? (
                    <img
                      src={getIPFSGatewayURL(profile.avatarCid)}
                      alt="Avatar"
                      className="w-20 h-20 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <User className="h-10 w-10 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        disabled={uploadingAvatar}
                        className="hidden"
                      />
                      <span className="inline-flex items-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-black dark:text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                        <Upload className="h-4 w-4" />
                        {uploadingAvatar ? 'Uploading...' : 'Upload Avatar'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Business Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Business Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter your business name"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter your location"
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Bio
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Tell us about your business..."
                />
              </div>

              <button
                onClick={handleSave}
                disabled={saving || !formData.name}
                className="bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white px-6 py-2 rounded-lg font-display font-semibold transition-colors"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>

          {/* Verification Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
              Verification Status
            </h3>
            {profile?.isVerified ? (
              <div className="flex items-center gap-3 text-green-600 dark:text-green-400">
                <CheckCircle className="h-6 w-6" />
                <div>
                  <p className="font-semibold">Verified Artisan</p>
                  {profile.verificationBadgeIpId && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                      Badge IP: {profile.verificationBadgeIpId.slice(0, 20)}...
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-yellow-600 dark:text-yellow-400">
                <Clock className="h-6 w-6" />
                <div>
                  <p className="font-semibold">Verification Pending</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Your verification is being reviewed by our admin team.
                  </p>
                </div>
              </div>
            )}

            {/* Verification Video */}
            {!profile?.isVerified && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Verification Video
                </label>
                {profile?.verificationVideoCid ? (
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Video uploaded</span>
                  </div>
                ) : (
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoUpload}
                      disabled={uploadingVideo}
                      className="hidden"
                    />
                    <span className="inline-flex items-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-black dark:text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                      <Upload className="h-4 w-4" />
                      {uploadingVideo ? 'Uploading...' : 'Upload Verification Video'}
                    </span>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Wallet Management */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
              Wallet Management
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Connected Wallet
                </label>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                  <p className="font-mono text-black dark:text-white break-all">
                    {address}
                  </p>
                </div>
              </div>
              <button
                onClick={disconnectWallet}
                className="bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
              >
                Disconnect Wallet
              </button>
            </div>
          </div>

          {/* SPG NFT Collection */}
          {profile?.spgNftContractAddress && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
                SPG NFT Collection
              </h3>
              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                <p className="font-mono text-xs text-black dark:text-white break-all">
                  {profile.spgNftContractAddress}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Settings;

