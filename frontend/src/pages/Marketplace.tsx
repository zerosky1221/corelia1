import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { assetsApi, AssetsQuery } from '../api/assets.api';
import { AssetCategory, Asset } from '../types';
import { AssetCard } from '../components/asset/AssetCard';
import { CategoryFilter } from '../components/asset/CategoryFilter';
import { AssetCardSkeleton } from '../components/common/Skeleton';
import { EmptyState, NoAssetsIcon } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { useInfiniteScroll, useIntersectionObserver } from '../hooks/useInfiniteScroll';
import { Input } from '../components/common/Input';

type SortOption = 'date_desc' | 'date_asc' | 'price_asc' | 'price_desc';

export default function Marketplace() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<AssetCategory | null>(null);
  const [sort, setSort] = useState<SortOption>('date_desc');

  const fetchAssets = useCallback(
    async (page: number) => {
      const query: AssetsQuery = {
        page,
        limit: 20,
        sort,
        ...(search && { search }),
        ...(category && { category }),
      };
      return assetsApi.getAssets(query);
    },
    [search, category, sort]
  );

  const { items, isLoading, isLoadingMore, error, loadMore, refresh, hasMore } =
    useInfiniteScroll<Asset>({ fetchFn: fetchAssets });

  const loadMoreRef = useIntersectionObserver(() => {
    if (hasMore && !isLoadingMore) {
      loadMore();
    }
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    refresh();
  };

  return (
    <div className="min-h-screen">
      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="px-4 pt-4">
        <div className="relative">
          <Input
            type="search"
            placeholder="Search assets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </form>

      {/* Category Filter */}
      <CategoryFilter
        selected={category}
        onChange={(cat) => {
          setCategory(cat);
          setTimeout(refresh, 0);
        }}
      />

      {/* Sort */}
      <div className="px-4 pb-4 flex justify-end">
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as SortOption);
            setTimeout(refresh, 0);
          }}
          className="bg-bg-card text-text-primary text-sm px-3 py-1.5 rounded-lg border border-border focus:border-accent-copper focus:outline-none"
        >
          <option value="date_desc">Newest</option>
          <option value="date_asc">Oldest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 px-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <AssetCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<NoAssetsIcon />}
          title="No assets found"
          description="Be the first to list an asset"
          action={{
            label: 'Create Asset',
            onClick: () => navigate('/asset/create'),
          }}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 px-4">
            {items.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>

          {/* Load more trigger */}
          <div ref={loadMoreRef} className="h-20 flex items-center justify-center">
            {isLoadingMore && (
              <div className="w-6 h-6 border-2 border-accent-copper border-t-transparent rounded-full animate-spin" />
            )}
          </div>
        </>
      )}

      {/* FAB */}
      <button
        onClick={() => navigate('/asset/create')}
        className="fixed bottom-24 right-4 w-14 h-14 bg-accent-copper rounded-full shadow-card flex items-center justify-center text-white hover:bg-accent-copper-hover transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-6 h-6"
        >
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
      </button>
    </div>
  );
}
