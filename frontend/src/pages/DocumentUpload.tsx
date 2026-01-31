import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Upload, FileText, X, Loader2 } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { useTheme } from '../contexts/ThemeContext';
import { useAuthStore } from '../store/authStore';

const documentTypes = {
  identity: {
    title: 'Identity Document',
    description: 'Upload a clear photo of your passport or ID card',
    types: ['passport', 'id_card', 'driver_license'],
    tips: [
      'Ensure all text is clearly visible',
      'Include all four corners of the document',
      'Avoid glare and shadows',
    ],
  },
  address: {
    title: 'Proof of Address',
    description: 'Upload a utility bill or bank statement from the last 3 months',
    types: ['utility_bill', 'bank_statement'],
    tips: [
      'Must be dated within last 3 months',
      'Your name and address must be visible',
      'Full document required',
    ],
  },
};

export function DocumentUpload() {
  const { type } = useParams<{ type: 'identity' | 'address' }>();
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { user, setUser, updateTrustScore } = useAuthStore();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const docConfig = type ? documentTypes[type] : null;
  if (!docConfig) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      setError('Please upload an image or PDF file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setSelectedFile(file);
    setError(null);

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !type || !user) return;

    setIsUploading(true);
    setError(null);

    try {
      // Simulate upload - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Add document to user
      const newDoc = {
        id: `doc-${Date.now()}`,
        type: docConfig.types[0] as 'passport' | 'id_card' | 'driver_license' | 'utility_bill' | 'bank_statement',
        status: 'pending' as const,
        uploadedAt: new Date().toISOString(),
      };

      setUser({
        ...user,
        documents: [...(user.documents || []), newDoc],
      });
      updateTrustScore();

      navigate('/verification');
    } catch {
      setError('Failed to upload document. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Layout showBack title={docConfig.title} showNav={false}>
      <div className="px-6 py-4">
        {/* Description */}
        <p className="mb-6" style={{ color: colors.textSecondary }}>
          {docConfig.description}
        </p>

        {/* Upload Area */}
        <div className="mb-6">
          {preview ? (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full rounded-xl object-cover"
                style={{ maxHeight: '300px' }}
              />
              <button
                onClick={() => {
                  setSelectedFile(null);
                  setPreview(null);
                }}
                className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: colors.error, color: 'white' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : selectedFile ? (
            <div
              className="rounded-xl p-6 border flex items-center gap-4"
              style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
            >
              <FileText className="w-10 h-10" style={{ color: colors.primary }} />
              <div className="flex-1 min-w-0">
                <p className="truncate" style={{ color: colors.text }}>{selectedFile.name}</p>
                <p className="text-sm" style={{ color: colors.textSecondary }}>
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                onClick={() => setSelectedFile(null)}
                style={{ color: colors.error }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-xl p-8 border-2 border-dashed flex flex-col items-center gap-4"
              style={{ borderColor: colors.surfaceBorder }}
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: colors.surface }}
              >
                <Upload className="w-8 h-8" style={{ color: colors.primary }} />
              </div>
              <div className="text-center">
                <p style={{ color: colors.text }}>Tap to upload</p>
                <p className="text-sm" style={{ color: colors.textSecondary }}>
                  JPG, PNG or PDF up to 10MB
                </p>
              </div>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {/* Error */}
        {error && (
          <div
            className="rounded-xl p-4 mb-6"
            style={{ backgroundColor: `${colors.error}10`, color: colors.error }}
          >
            {error}
          </div>
        )}

        {/* Tips */}
        <div className="mb-6">
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Tips
          </h3>
          <div
            className="rounded-xl p-4 border space-y-2"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            {docConfig.tips.map((tip, i) => (
              <p key={i} className="text-sm flex items-start gap-2">
                <span style={{ color: colors.success }}>•</span>
                <span style={{ color: colors.textSecondary }}>{tip}</span>
              </p>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="w-full rounded-xl py-4 flex items-center justify-center gap-2 disabled:opacity-50"
          style={{ backgroundColor: colors.primary, color: colors.background }}
        >
          {isUploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <span>Submit for Review</span>
          )}
        </button>
      </div>
    </Layout>
  );
}
