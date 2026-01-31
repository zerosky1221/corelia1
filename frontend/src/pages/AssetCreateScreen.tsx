import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Loader2 } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { assetsApi } from '../api/assets.api';
import { uploadApi } from '../api/upload.api';

const categories = [
  { value: 'ACCOUNT', label: 'Account' },
  { value: 'DOMAIN', label: 'Domain' },
  { value: 'LICENSE', label: 'License' },
  { value: 'NFT', label: 'NFT' },
  { value: 'SOFTWARE', label: 'Software' },
  { value: 'OTHER', label: 'Other' },
];

export function AssetCreateScreen() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('ACCOUNT');
  const [price, setPrice] = useState('');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const url = await uploadApi.uploadImage(file);
      setImages(prev => [...prev, url]);
    } catch (err) {
      console.error('Upload error:', err);
      setError('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      setError('Please upload at least one image');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const asset = await assetsApi.createAsset({
        title,
        description,
        category: category as any,
        price: parseFloat(price),
        images,
      });

      navigate(`/asset/${asset.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to create asset');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      <div className="px-6 py-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate(-1)} style={{ color: colors.text }}>
            <ArrowLeft className="w-6 h-6" strokeWidth={1.5} />
          </button>
          <h1
            className="text-2xl"
            style={{ fontFamily: 'Fraunces, serif', color: colors.text }}
          >
            Create Asset
          </h1>
        </div>

        {/* Error */}
        {error && (
          <div
            className="px-4 py-3 rounded-xl mb-6 border"
            style={{ backgroundColor: `${colors.error}10`, borderColor: colors.error, color: colors.error }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Images */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
              Images
            </label>
            <div className="flex flex-wrap gap-3">
              {images.map((url, index) => (
                <div key={index} className="relative w-24 h-24">
                  <img
                    src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${url}`}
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
                  className="w-24 h-24 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer"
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
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter asset title"
              className="w-full px-4 py-3 rounded-xl border focus:outline-none"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.surfaceBorder,
                color: colors.text
              }}
              required
              minLength={3}
              maxLength={100}
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border focus:outline-none"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.surfaceBorder,
                color: colors.text
              }}
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Price ($)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              className="w-full px-4 py-3 rounded-xl border focus:outline-none"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.surfaceBorder,
                color: colors.text
              }}
              required
              min="0.01"
              step="0.01"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your asset..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border focus:outline-none resize-none"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.surfaceBorder,
                color: colors.text
              }}
              required
              minLength={10}
              maxLength={2000}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading || isUploading}
            className="w-full rounded-xl py-4 flex items-center justify-center gap-2 disabled:opacity-50"
            style={{ backgroundColor: colors.primary, color: colors.background }}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Asset'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
