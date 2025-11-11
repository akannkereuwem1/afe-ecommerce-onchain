import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../../context/WalletContext';
import { createProduct, type ProductInput } from '../../lib/services/productService';
import { CheckCircle, Upload, X, Loader2 } from 'lucide-react';

type UploadStep = 'form' | 'images' | 'audio' | 'metadata' | 'story' | 'composedb' | 'success';

const AddProduct = () => {
  const navigate = useNavigate();
  const { address, isConnected, primaryWallet } = useWallet();
  const [currentStep, setCurrentStep] = useState<UploadStep>('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    royaltyPercentage: '5',
  });

  const [files, setFiles] = useState({
    imageFile: null as File | null,
    image2File: null as File | null,
    audioFile: null as File | null,
  });

  const [uploadProgress, setUploadProgress] = useState({
    images: false,
    audio: false,
    metadata: false,
    story: false,
    composedb: false,
  });

  const [result, setResult] = useState<{
    productId?: string;
    ipId?: string;
    imageCid?: string;
    image2Cid?: string;
    audioCid?: string;
    metadataCid?: string;
  } | null>(null);

  const categories = [
    'Jewellery',
    'Crochet',
    'Raffia',
    'Woodwork',
    'Fabric',
    'Ready-made',
    'Ekong Nke',
  ];

  const handleFileChange = (
    field: 'imageFile' | 'image2File' | 'audioFile',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      setFiles({ ...files, [field]: file });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected || !address || !primaryWallet?.connector) {
      setError('Please connect your wallet');
      return;
    }

    if (!files.imageFile) {
      setError('Please upload at least one product image');
      return;
    }

    if (!formData.title || !formData.price) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Step 1: Upload images
      setCurrentStep('images');
      setUploadProgress({ ...uploadProgress, images: true });
      // Images will be uploaded in createProduct function

      // Step 2: Upload audio (if provided)
      if (files.audioFile) {
        setCurrentStep('audio');
        setUploadProgress({ ...uploadProgress, audio: true });
      }

      // Step 3: Create metadata
      setCurrentStep('metadata');
      setUploadProgress({ ...uploadProgress, metadata: true });

      // Step 4: Register IP asset on Story Protocol
      setCurrentStep('story');
      setUploadProgress({ ...uploadProgress, story: true });

      // Step 5: Save to ComposeDB
      setCurrentStep('composedb');
      setUploadProgress({ ...uploadProgress, composedb: true });

      // Create product (handles all steps)
      const productInput: ProductInput = {
        title: formData.title,
        description: formData.description || undefined,
        imageFile: files.imageFile,
        image2File: files.image2File || undefined,
        audioFile: files.audioFile || undefined,
        price: parseFloat(formData.price),
        category: formData.category || undefined,
        royaltyPercentage: parseFloat(formData.royaltyPercentage),
      };

      const product = await createProduct(
        primaryWallet.connector,
        address,
        productInput
      );

      setResult({
        productId: product.id,
        ipId: product.storyIpId,
        imageCid: product.imageCid,
        image2Cid: product.image2Cid,
        audioCid: product.audioCid,
      });

      setCurrentStep('success');
      setUploadProgress({
        images: false,
        audio: false,
        metadata: false,
        story: false,
        composedb: false,
      });
    } catch (err: any) {
      console.error('Error creating product:', err);
      setError(err.message || 'Failed to create product. Please try again.');
      setCurrentStep('form');
      setUploadProgress({
        images: false,
        audio: false,
        metadata: false,
        story: false,
        composedb: false,
      });
    } finally {
      setLoading(false);
    }
  };

  const getStepStatus = (step: UploadStep) => {
    const stepOrder: UploadStep[] = [
      'form',
      'images',
      'audio',
      'metadata',
      'story',
      'composedb',
      'success',
    ];
    const currentIndex = stepOrder.indexOf(currentStep);
    const stepIndex = stepOrder.indexOf(step);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
  };

  if (!isConnected || !address) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">
            Please connect your wallet to add a product.
          </p>
        </div>
      </div>
    );
  }

  if (currentStep === 'success' && result) {
    return (
      <div className="p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-black dark:text-white mb-4">
              Product Created Successfully!
            </h2>

            <div className="space-y-4 mb-6 text-left">
              {result.ipId && (
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Story Protocol IP Asset ID
                  </p>
                  <p className="font-mono text-sm text-black dark:text-white break-all mb-2">
                    {result.ipId}
                  </p>
                  <a
                    href={`https://explorer.story.foundation/ip/${result.ipId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:text-primary/80 text-sm font-medium"
                  >
                    View on Story Protocol Explorer →
                  </a>
                </div>
              )}

              {result.imageCid && (
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Image IPFS CID
                  </p>
                  <p className="font-mono text-xs text-black dark:text-white break-all">
                    {result.imageCid}
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setCurrentStep('form');
                  setFormData({
                    title: '',
                    description: '',
                    category: '',
                    price: '',
                    royaltyPercentage: '5',
                  });
                  setFiles({
                    imageFile: null,
                    image2File: null,
                    audioFile: null,
                  });
                  setResult(null);
                }}
                className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-black dark:text-white px-6 py-3 rounded-lg font-display font-semibold transition-colors"
              >
                Add Another Product
              </button>
              <button
                onClick={() => navigate('/seller/dashboard/products')}
                className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-display font-semibold transition-colors"
              >
                View Products
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">
          Add New Product
        </h2>

        {/* Progress Steps */}
        {currentStep !== 'form' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
            <div className="flex items-center justify-between">
              {[
                { step: 'images', label: 'Upload Images' },
                { step: 'audio', label: 'Upload Audio' },
                { step: 'metadata', label: 'Create Metadata' },
                { step: 'story', label: 'Register IP Asset' },
                { step: 'composedb', label: 'Save to ComposeDB' },
              ].map(({ step, label }) => {
                const status = getStepStatus(step as UploadStep);
                return (
                  <div key={step} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          status === 'completed'
                            ? 'bg-green-500 text-white'
                            : status === 'current'
                            ? 'bg-primary text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                        }`}
                      >
                        {status === 'completed' ? (
                          <CheckCircle className="h-5 w-5" />
                        ) : status === 'current' ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-current" />
                        )}
                      </div>
                      <p
                        className={`text-xs mt-2 ${
                          status === 'current'
                            ? 'text-primary font-semibold'
                            : 'text-gray-500 dark:text-gray-400'
                        }`}
                      >
                        {label}
                      </p>
                    </div>
                    {step !== 'composedb' && (
                      <div
                        className={`h-1 w-16 mx-2 ${
                          status === 'completed'
                            ? 'bg-green-500'
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Product Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter product title"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Describe your product..."
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Price (₦) *
            </label>
            <input
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              required
              min="0"
              step="0.01"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="0.00"
            />
          </div>

          {/* Royalty Percentage */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Royalty Percentage (%)
            </label>
            <input
              type="number"
              value={formData.royaltyPercentage}
              onChange={(e) => setFormData({ ...formData, royaltyPercentage: e.target.value })}
              min="0"
              max="100"
              step="0.1"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="5"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Percentage of revenue you'll receive from remixes/derivatives
            </p>
          </div>

          {/* Primary Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Primary Image *
            </label>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange('imageFile', e)}
                required
                className="hidden"
              />
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-primary transition-colors">
                {files.imageFile ? (
                  <div className="flex items-center justify-center gap-3">
                    <img
                      src={URL.createObjectURL(files.imageFile)}
                      alt="Preview"
                      className="w-20 h-20 object-cover rounded"
                    />
                    <div className="text-left">
                      <p className="text-sm font-medium text-black dark:text-white">
                        {files.imageFile.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {(files.imageFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFiles({ ...files, imageFile: null });
                      }}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload primary image
                    </p>
                  </div>
                )}
              </div>
            </label>
          </div>

          {/* Secondary Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Secondary Image (Optional)
            </label>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange('image2File', e)}
                className="hidden"
              />
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-primary transition-colors">
                {files.image2File ? (
                  <div className="flex items-center justify-center gap-3">
                    <img
                      src={URL.createObjectURL(files.image2File)}
                      alt="Preview"
                      className="w-20 h-20 object-cover rounded"
                    />
                    <div className="text-left">
                      <p className="text-sm font-medium text-black dark:text-white">
                        {files.image2File.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {(files.image2File.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFiles({ ...files, image2File: null });
                      }}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload secondary image (optional)
                    </p>
                  </div>
                )}
              </div>
            </label>
          </div>

          {/* Audio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Audio File (Optional)
            </label>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => handleFileChange('audioFile', e)}
                className="hidden"
              />
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-primary transition-colors">
                {files.audioFile ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-20 h-20 bg-primary/20 rounded flex items-center justify-center">
                      <Upload className="h-10 w-10 text-primary" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-black dark:text-white">
                        {files.audioFile.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {(files.audioFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFiles({ ...files, audioFile: null });
                      }}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload audio file (optional)
                    </p>
                  </div>
                )}
              </div>
            </label>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/seller/dashboard/products')}
              className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-display font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white px-6 py-3 rounded-lg font-display font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Creating Product...
                </>
              ) : (
                'Create Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;

