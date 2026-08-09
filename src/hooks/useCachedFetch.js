import { useEffect, useState, useCallback, useRef } from "react";
import { cacheGet, cacheSet, cacheSubscribe } from "../lib/cache";

/**
 * Hook: fetch data with caching
 *
 * @param {string} key - cache key
 * @param {function} fetcher - async function that returns data
 * @param {object} options - { enabled: boolean }
 *
 * Usage:
 *   const { data, loading, error, refetch } = useCachedFetch(
 *     `threads:${filters}`,
 *     () => pulseApi.listThreads(filters)
 *   );
 */
export function useCachedFetch(key, fetcher, options = {}) {
  const { enabled = true } = options;
  const cached = cacheGet(key);
  const [data, setData] = useState(cached);
  const [loading, setLoading] = useState(!cached && enabled);
  const [error, setError] = useState(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const doFetch = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current();
      cacheSet(key, result);
      setData(result);
    } catch (err) {
      setError(err);
      console.error(`Fetch failed for ${key}:`, err);
    } finally {
      setLoading(false);
    }
  }, [key, enabled]);

  // Fetch on mount if not cached
  useEffect(() => {
    if (!enabled) return;
    if (!cacheGet(key)) {
      doFetch();
    } else {
      // Already cached, just make sure state matches
      setData(cacheGet(key));
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  // Subscribe to cache invalidations for this key
  useEffect(() => {
    return cacheSubscribe(key, () => {
      const current = cacheGet(key);
      if (current === undefined) {
        // Cache was invalidated → refetch
        doFetch();
      } else {
        // Cache was updated by someone else → sync state
        setData(current);
      }
    });
  }, [key, doFetch]);

  return { data, loading, error, refetch: doFetch };
}