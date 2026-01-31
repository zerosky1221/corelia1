import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Loader2, Trash2 } from 'lucide-react';
import { assetsApi } from '../api/assets.api';
import { uploadApi } from '../api/upload.api';
import { Asset } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { BottomNav } from '../components/layout/BottomNav';

const categories = [
  { value: 'ACCOUNT', label: 'Account' },
  { value: 'DOMAIN', label: 'Domain' },
  { value: 'LICENSE', label: 'License' },
  { value: 'NFT', label: 'NFT' },
  { value: 'SOFTWARE', label: 'Software' },
  { value: 'OTHER', label: 'Other' },
];

export default function AssetEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { colors } = useTheme();

  const [asset, setAsset] = useState<Asset | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('ACCOUNT');
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (!id) return;

    const fetchAsset = async () => {
      try {
        const data = await assetsApi.getAssetById(id);
        setAsset(data);
        setTitle(data.title);
        setDescription(data.description);
        setCategory(data.category);
        setPrice(data.price);
        setImages(data.images || []);
      } catch (err) {
        setError('Failed to load asset');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAsset();
  }, [id]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await uploadApi.uploadImage(file);
      setImages(prev => [...prev, url]);
    } catch (err) {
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
    if (!id || images.length === 0) return;

    setIsSaving(true);
    setError(null);

    try {
      await assetsApi.updateAsset(id, {
        title,
        description,
        category: category as any,
        price: parseFloat(price),
        images,
      });
      alert('Asset updated successfully!');
      navigate(`/asset/${id}`, { replace: true });
    } catch (err) {
      setError('Failed to update asset');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!confirm('Are you sure you want to delete this asset?')) return;

    setIsDeleting(true);
    try {
      await assetsApi.deleteAsset(id);
      alert('Asset deleted');
      navigate('/profile/assets', { replace: true });
    } catch (err) {
      alert('Failed to delete asset');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.primary }} />
      </div>
    );
  }

  if (error && !asset) {
    return (
      <div className="min-h-screen pb-24" style={{ backgroundColor: colors.background }}>
        <div className="px-6 pt-14">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm mb-6"
            style={{ color: colors.textSecondary }}
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back</span>
          </button>
          <div className="text-center py-12">
            <p style={{ color: colors.error }}>{error}</p>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="px-6 pt-14 pb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm mb-6"
          style={{ color: colors.textSecondary }}
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back</span>
        </button>

        <h1 className="text-2xl" style={{ fontFamily: 'Fraunces, serif', color: colors.text }}>
          Edit Asset
        </h1>
      </div>

      {/* Error */}
      {error && (
        <div className="px-6 mb-4">
          <div
            className="px-4 py-3 rounded-xl border"
            style={{ backgroundColor: `${colors.error}10`, borderColor: colors.error, color: colors.error }}
          >
            {error}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="px-6 space-y-6">
        {/* Images */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
            Images
          </label>
          <div className="flex flex-wrap gap-3">
            {images.map((url, index) => (
              <div key={index} className="relative w-24 h-24">
                <img
                  src={url.startsWith('/') ? `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${url}` : url}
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
          disabled={isSaving || isUploading || images.length === 0}
          className="w-full rounded-xl py-4 flex items-center justify-center gap-2 disabled:opacity-50"
          style={{ backgroundColor: colors.primary, color: colors.background }}
        >
          {isSaving ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Changes'
          )}
        </button>

        {/* Delete */}
        <div className="pt-6 border-t" style={{ borderColor: colors.surfaceBorder }}>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="w-full rounded-xl py-4 flex items-center justify-center gap-2 disabled:opacity-50"
            style={{ backgroundColor: colors.error, color: colors.background }}
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-5 h-5" />
                Delete Asset
              </>
            )}
          </button>
        </div>
      </form>

      <BottomNav />
    </div>
  );
}
