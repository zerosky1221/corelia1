import { useState } from 'react';
import { ArrowLeft, Upload, X, Loader2 } from 'lucide-react';
import { useTheme } from '../../../contexts/ThemeContext';
import { DealData } from '../DealBuilder';
import { uploadApi } from '../../../api/upload.api';
import { apiClient } from '../../../api/client';

interface Props {
  data: Partial<DealData>;
  onUpdate: (data: Partial<DealData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export function AssetDetailsStep({ data, onUpdate, onNext, onBack }: Props) {
  const { colors } = useTheme();
  const [images, setImages] = useState<string[]>(data.images || []);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const categories = [
    'Telegram Gifts', 'Telegram Stickers', 'Usernames',
    'NFT', 'Domain', 'Software License', 'Other'
  ];

  const assetTypes = [
    { id: 'physical', label: 'Physical' },
    { id: 'digital', label: 'Digital' },
    { id: 'real_estate', label: 'Real Estate' },
  ];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File too large. Maximum size is 10MB.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    try {
      const url = await uploadApi.uploadImage(file);
      const newImages = [...images, url];
      setImages(newImages);
      onUpdate({ images: newImages });
    } catch (err: any) {
      console.error('Upload error:', err);
      setUploadError(err.message || 'Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    onUpdate({ images: newImages });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="px-6 pt-6 safe-area-top">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm mb-6"
          style={{ color: colors.textSecondary }}
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back</span>
        </button>

        <h1
          className="text-3xl mb-2"
          style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
        >
          Asset Details
        </h1>
        <p style={{ color: colors.textSecondary }}>
          Enter asset information
        </p>
      </div>

      <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
        {/* Asset Name */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Asset Name
          </label>
          <input
            type="text"
            value={data.assetName || ''}
            onChange={(e) => onUpdate({ assetName: e.target.value })}
            placeholder="e.g. Telegram Username @example"
            className="w-full px-4 py-4 rounded-xl border-0"
            style={{ backgroundColor: colors.surface, color: colors.text }}
            required
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Category
          </label>
          <select
            value={data.category || ''}
            onChange={(e) => onUpdate({ category: e.target.value })}
            className="w-full px-4 py-4 rounded-xl border-0 appearance-none"
            style={{ backgroundColor: colors.surface, color: colors.text }}
            required
          >
            <option value="">Select category</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Description
          </label>
          <textarea
            value={data.description || ''}
            onChange={(e) => onUpdate({ description: e.target.value })}
            placeholder="Detailed description of the asset..."
            rows={4}
            className="w-full px-4 py-4 rounded-xl border-0 resize-none"
            style={{ backgroundColor: colors.surface, color: colors.text }}
            required
          />
        </div>

        {/* Estimated Value */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Estimated Value
          </label>
          <input
            type="number"
            value={data.estimatedValue || ''}
            onChange={(e) => onUpdate({ estimatedValue: parseFloat(e.target.value) })}
            placeholder="$0.00"
            className="w-full px-4 py-4 rounded-xl border-0"
            style={{ backgroundColor: colors.surface, color: colors.text }}
            required
            min="1"
            step="0.01"
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Location (Optional)
          </label>
          <input
            type="text"
            value={data.location || ''}
            onChange={(e) => onUpdate({ location: e.target.value })}
            placeholder="City, Country"
            className="w-full px-4 py-4 rounded-xl border-0"
            style={{ backgroundColor: colors.surface, color: colors.text }}
          />
        </div>

        {/* Asset Type */}
        <div>
          <label className="block text-sm font-medium mb-3" style={{ color: colors.text }}>
            Asset Type
          </label>
          <div className="flex gap-2">
            {assetTypes.map(type => (
              <button
                key={type.id}
                type="button"
                onClick={() => onUpdate({ assetType: type.id as DealData['assetType'] })}
                className="flex-1 py-3 rounded-xl text-sm font-medium transition-colors"
                style={{
                  backgroundColor: data.assetType === type.id ? colors.primary : colors.surface,
                  color: data.assetType === type.id ? colors.background : colors.text,
                }}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Photos */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Photos
          </label>
          <div className="flex flex-wrap gap-3">
            {images.map((url, index) => (
              <div key={index} className="relative w-20 h-20">
                <img
                  src={`${apiClient.getBaseUrl()}${url}`}
                  alt={`Upload ${index + 1}`}
                  className="w-full h-full object-cover rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: colors.error, color: colors.background }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}

            {images.length < 5 && (
              <label
                className="w-20 h-20 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer"
                style={{ borderColor: colors.surfaceBorder }}
              >
                {isUploading ? (
                  <Loader2 className="w-6 h-6 animate-spin" style={{ color: colors.primary }} />
                ) : (
                  <Upload className="w-6 h-6" style={{ color: colors.textSecondary }} />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </label>
            )}
          </div>
          <p className="text-xs mt-2" style={{ color: colors.textSecondary }}>
            Upload up to 5 photos (max 10MB each)
          </p>
          {uploadError && (
            <p className="text-sm mt-2" style={{ color: colors.error }}>
              {uploadError}
            </p>
          )}
        </div>

        {/* Submit */}
        <div className="pt-4">
          <button
            type="submit"
            className="w-full py-4 rounded-xl font-medium"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            Continue
          </button>
          <button
            type="button"
            onClick={onBack}
            className="w-full py-3 text-center mt-3"
            style={{ color: colors.textSecondary }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
