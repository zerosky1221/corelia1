import { useState, useCallback, useRef, useEffect } from 'react';
import { Pagination } from '../types';

interface UseInfiniteScrollOptions<T> {
  fetchFn: (page: number) => Promise<{ items: T[]; pagination: Pagination }>;
  initialPage?: number;
}

export function useInfiniteScroll<T>({
  fetchFn,
  initialPage = 1,
}: UseInfiniteScrollOptions<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentPage = useRef(initialPage);

  const loadInitial = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    currentPage.current = initialPage;

    try {
      const result = await fetchFn(initialPage);
      setItems(result.items);
      setPagination(result.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [fetchFn, initialPage]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !pagination?.hasNext) return;

    setIsLoadingMore(true);
    const nextPage = currentPage.current + 1;

    try {
      const result = await fetchFn(nextPage);
      setItems((prev) => [...prev, ...result.items]);
      setPagination(result.pagination);
      currentPage.current = nextPage;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load more');
    } finally {
      setIsLoadingMore(false);
    }
  }, [fetchFn, isLoadingMore, pagination?.hasNext]);

  const refresh = useCallback(() => {
    loadInitial();
  }, [loadInitial]);

  // Load initial data
  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  return {
    items,
    pagination,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
    refresh,
    hasMore: pagination?.hasNext ?? false,
  };
}

export function useIntersectionObserver(
  callback: () => void,
  options?: IntersectionObserverInit
) {
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          callback();
        }
      },
      { threshold: 0.1, ...options }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [callback, options]);

  return targetRef;
}
