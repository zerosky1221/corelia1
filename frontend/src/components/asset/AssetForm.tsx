import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useRef } from 'react';
import { Input, Textarea, Select } from '../common/Input';
import { Button } from '../common/Button';
import { CATEGORY_LABELS } from '../../types';
import { uploadApi } from '../../api/upload.api';

const assetSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
  category: z.enum(['ACCOUNT', 'DOMAIN', 'LICENSE', 'NFT', 'SOFTWARE', 'OTHER']),
  price: z.number().positive('Price must be greater than 0'),
});

type AssetFormData = z.infer<typeof assetSchema>;

interface AssetFormProps {
  defaultValues?: Partial<AssetFormData & { images: string[] }>;
  onSubmit: (data: AssetFormData & { images: string[] }) => Promise<void>;
  submitLabel?: string;
  isLoading?: boolean;
}

export function AssetForm({
  defaultValues,
  onSubmit,
  submitLabel = 'Create Asset',
  isLoading = false,
}: AssetFormProps) {
  const [images, setImages] = useState<string[]>(defaultValues?.images || []);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AssetFormData>({
    resolver: zodResolver(assetSchema),
    defaultValues: {
      title: defaultValues?.title || '',
      description: defaultValues?.description || '',
      category: defaultValues?.category || 'OTHER',
      price: defaultValues?.price || undefined,
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || images.length >= 5) return;

    setIsUploading(true);
    try {
      const newImages = await uploadApi.uploadMultiple(
        Array.from(files).slice(0, 5 - images.length)
      );
      setImages((prev) => [...prev, ...newImages]);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFormSubmit = async (data: AssetFormData) => {
    await onSubmit({ ...data, images });
  };

  const categoryOptions = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-text-primary mb-2">
          Images (1-5)
        </label>
        <div className="flex gap-2 flex-wrap">
          {images.map((img, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden">
              <img src={img} alt={`Asset ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 w-5 h-5 bg-error rounded-full flex items-center justify-center"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-3 h-3 text-white"
                >
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>
          ))}
          {images.length < 5 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-20 h-20 border-2 border-dashed border-border rounded-lg flex items-center justify-center text-text-secondary hover:border-accent-copper hover:text-accent-copper transition-colors"
            >
              {isUploading ? (
                <div className="w-5 h-5 border-2 border-accent-copper border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-6 h-6"
                >
                  <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                </svg>
              )}
            </button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
        {images.length === 0 && (
          <p className="mt-1 text-sm text-error">At least one image is required</p>
        )}
      </div>

      <Input
        label="Title"
        placeholder="Enter asset title"
        error={errors.title?.message}
        {...register('title')}
      />

      <Select
        label="Category"
        options={categoryOptions}
        error={errors.category?.message}
        {...register('category')}
      />

      <Input
        label="Price ($)"
        type="number"
        step="0.01"
        placeholder="Enter price"
        error={errors.price?.message}
        {...register('price', { valueAsNumber: true })}
      />

      <Textarea
        label="Description"
        placeholder="Describe your asset in detail"
        rows={5}
        error={errors.description?.message}
        {...register('description')}
      />

      <Button
        type="submit"
        fullWidth
        isLoading={isLoading}
        disabled={images.length === 0 || isUploading}
      >
        {submitLabel}
      </Button>
    </form>
  );
}
