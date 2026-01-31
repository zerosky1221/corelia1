import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Info, AlertCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuthStore } from '../store/authStore';
import { auctionsApi, CreateAuctionInput } from '../api/auctions.api';
import { apiClient } from '../api/client';

const CATEGORIES = ['Electronics', 'Collectibles', 'Art', 'Gaming', 'Fashion', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Excellent', 'Good', 'Fair'];
const DURATIONS = [
  { value: '1d', label: '1 Day' },
  { value: '3d', label: '3 Days' },
  { value: '5d', label: '5 Days' },
  { value: '7d', label: '7 Days' },
  { value: '14d', label: '14 Days' },
];

export function CreateAuctionScreen() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<CreateAuctionInput>({
    title: '',
    description: '',
    images: [],
    category: '',
    condition: '',
    startingPrice: 0,
    reservePrice: undefined,
    buyNowPrice: undefined,
    duration: '7d',
  });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showFeeInfo, setShowFeeInfo] = useState(false);

  const fees = auctionsApi.calculateFees(form.startingPrice || 0);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    try {
      setUploading(true);
      setError('');
      const uploadPromises = Array.from(files).map(async (file) => {
        const result = await apiClient.upload(file);
        return result.url;
      });
      const urls = await Promise.all(uploadPromises);
      setForm({ ...form, images: [...form.images, ...urls] });
    } catch (err: unknown) {
      console.error('Upload failed:', err);
      setError('Failed to upload images. Please try again.');
    } finally {
      setUploading(false);
      // Clear the file input so the same file can be selected again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = (index: number) => {
    setForm({
      ...form,
      images: form.images.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      navigate('/wallet/connect');
      return;
    }

    // Validation
    if (!form.title.trim()) {
      setError('Please enter a title');
      return;
    }
    if (!form.description.trim()) {
      setError('Please enter a description');
      return;
    }
    if (form.images.length === 0) {
      setError('Please add at least one image');
      return;
    }
    if (!form.category) {
      setError('Please select a category');
      return;
    }
    if (!form.condition) {
      setError('Please select condition');
      return;
    }
    if (!form.startingPrice || form.startingPrice <= 0) {
      setError('Please enter a valid starting price');
      return;
    }
    if (form.buyNowPrice && form.buyNowPrice <= form.startingPrice) {
      setError('Buy Now price must be higher than starting price');
      return;
    }
    if (form.reservePrice && form.reservePrice <= form.startingPrice) {
      setError('Reserve price must be higher than starting price');
      return;
    }

    try {
      setError('');
      setSubmitting(true);
      const auction = await auctionsApi.create(form);
      navigate(`/auctions/${auction.id}`);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || 'Failed to create auction');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pb-32" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="sticky top-0 z-10 px-6 py-4 flex items-center gap-4 safe-area-top" style={{ backgroundColor: colors.background }}>
        <button onClick={() => navigate(-1)} className="p-2 -ml-2">
          <ArrowLeft className="w-5 h-5" style={{ color: colors.text }} />
        </button>
        <h1 className="text-lg font-medium" style={{ color: colors.text }}>
          Create Auction
        </h1>
      </div>

      <div className="px-6">
        {/* Images */}
        <div className="mb-6">
          <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
            Photos *
          </label>
          <div className="flex flex-wrap gap-3">
            {form.images.map((url, index) => (
              <div key={index} className="relative w-24 h-24 rounded-xl overflow-hidden">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 p-1 rounded-full"
                  style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
                >
                  <X className="w-3 h-3 text-white" />
                </button>
              </div>
            ))}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-24 h-24 rounded-xl border-2 border-dashed flex flex-col items-center justify-center"
              style={{ borderColor: colors.surfaceBorder }}
            >
              {uploading ? (
                <div
                  className="w-6 h-6 border-2 rounded-full animate-spin"
                  style={{ borderColor: colors.surfaceBorder, borderTopColor: colors.primary }}
                />
              ) : (
                <>
                  <Upload className="w-5 h-5 mb-1" style={{ color: colors.textSecondary }} />
                  <span className="text-xs" style={{ color: colors.textSecondary }}>Add</span>
                </>
              )}
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>

        {/* Title */}
        <div className="mb-4">
          <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
            Title *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="What are you selling?"
            maxLength={100}
            className="w-full px-4 py-3 rounded-xl border outline-none"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.surfaceBorder,
              color: colors.text,
            }}
          />
        </div>

        {/* Description */}
        <div className="mb-4">
          <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
            Description *
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe your item in detail..."
            rows={4}
            className="w-full px-4 py-3 rounded-xl border outline-none resize-none"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.surfaceBorder,
              color: colors.text,
            }}
          />
        </div>

        {/* Category & Condition */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Category *
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border outline-none"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.surfaceBorder,
                color: colors.text,
              }}
            >
              <option value="">Select</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Condition *
            </label>
            <select
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border outline-none"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.surfaceBorder,
                color: colors.text,
              }}
            >
              <option value="">Select</option>
              {CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>{cond}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Duration */}
        <div className="mb-4">
          <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
            Auction Duration
          </label>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {DURATIONS.map((dur) => (
              <button
                key={dur.value}
                onClick={() => setForm({ ...form, duration: dur.value })}
                className="px-4 py-2 rounded-lg whitespace-nowrap"
                style={{
                  backgroundColor: form.duration === dur.value ? colors.primary : colors.surface,
                  color: form.duration === dur.value ? colors.background : colors.text,
                }}
              >
                {dur.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pricing */}
        <div
          className="p-4 rounded-xl mb-4 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium" style={{ color: colors.text }}>Pricing</h3>
            <button onClick={() => setShowFeeInfo(!showFeeInfo)}>
              <Info className="w-4 h-4" style={{ color: colors.textSecondary }} />
            </button>
          </div>

          {showFeeInfo && (
            <div
              className="mb-4 p-3 rounded-lg"
              style={{ backgroundColor: `${colors.primary}10` }}
            >
              <p className="text-sm" style={{ color: colors.text }}>
                Seller fee: 2.5% of final price (min $1)
              </p>
              <p className="text-sm" style={{ color: colors.text }}>
                Buyer fee: 1% of final price (min $0.50)
              </p>
            </div>
          )}

          {/* Starting Price */}
          <div className="mb-4">
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Starting Price *
            </label>
            <div
              className="flex items-center rounded-xl border overflow-hidden"
              style={{ backgroundColor: colors.background, borderColor: colors.surfaceBorder }}
            >
              <span className="px-4 text-lg" style={{ color: colors.textSecondary }}>$</span>
              <input
                type="number"
                value={form.startingPrice || ''}
                onChange={(e) => setForm({ ...form, startingPrice: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
                min="0"
                step="0.01"
                className="flex-1 py-3 bg-transparent outline-none text-lg"
                style={{ color: colors.text }}
              />
            </div>
            {form.startingPrice > 0 && (
              <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                You'll receive: ${fees.sellerReceives} (after 2.5% fee)
              </p>
            )}
          </div>

          {/* Reserve Price */}
          <div className="mb-4">
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Reserve Price (Optional)
            </label>
            <div
              className="flex items-center rounded-xl border overflow-hidden"
              style={{ backgroundColor: colors.background, borderColor: colors.surfaceBorder }}
            >
              <span className="px-4 text-lg" style={{ color: colors.textSecondary }}>$</span>
              <input
                type="number"
                value={form.reservePrice || ''}
                onChange={(e) => setForm({ ...form, reservePrice: parseFloat(e.target.value) || undefined })}
                placeholder="Hidden minimum"
                min="0"
                step="0.01"
                className="flex-1 py-3 bg-transparent outline-none"
                style={{ color: colors.text }}
              />
            </div>
            <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
              Item won't sell below this price
            </p>
          </div>

          {/* Buy Now Price */}
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Buy Now Price (Optional)
            </label>
            <div
              className="flex items-center rounded-xl border overflow-hidden"
              style={{ backgroundColor: colors.background, borderColor: colors.surfaceBorder }}
            >
              <span className="px-4 text-lg" style={{ color: colors.textSecondary }}>$</span>
              <input
                type="number"
                value={form.buyNowPrice || ''}
                onChange={(e) => setForm({ ...form, buyNowPrice: parseFloat(e.target.value) || undefined })}
                placeholder="Instant purchase price"
                min="0"
                step="0.01"
                className="flex-1 py-3 bg-transparent outline-none"
                style={{ color: colors.text }}
              />
            </div>
            <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
              Allow buyers to purchase instantly
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            className="mb-4 p-3 rounded-lg flex items-center gap-2"
            style={{ backgroundColor: `${colors.error}20` }}
          >
            <AlertCircle className="w-4 h-4" style={{ color: colors.error }} />
            <p className="text-sm" style={{ color: colors.error }}>{error}</p>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div
        className="fixed bottom-0 left-0 right-0 p-6 border-t safe-area-bottom"
        style={{ backgroundColor: colors.background, borderColor: colors.surfaceBorder }}
      >
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-4 rounded-xl font-medium"
          style={{ backgroundColor: colors.primary, color: colors.background }}
        >
          {submitting ? 'Creating...' : 'Create Auction'}
        </button>
      </div>
    </div>
  );
}
