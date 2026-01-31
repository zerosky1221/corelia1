import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { assetsApi, CreateAssetInput } from '../api/assets.api';
import { AssetForm } from '../components/asset/AssetForm';
import { useBackButton } from '../hooks/useTelegram';

export default function AssetCreate() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  useBackButton(true);

  const handleSubmit = async (data: CreateAssetInput & { images: string[] }) => {
    setIsLoading(true);
    try {
      const asset = await assetsApi.createAsset(data);
      navigate(`/asset/${asset.id}`, { replace: true });
    } catch (error) {
      console.error('Failed to create asset:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary p-4">
      <h1 className="text-2xl font-semibold text-text-primary mb-6">Create Asset</h1>
      <AssetForm onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
}
