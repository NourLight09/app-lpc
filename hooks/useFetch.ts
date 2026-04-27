import { useCallback, useEffect, useState } from 'react';
import apiClient from '@/services/api';

interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Custom hook to fetch data from Strapi API
 * @param endpoint The API endpoint (e.g., 'missions', 'pricing-plans?populate=*')
 */
export const useFetch = <T,>(endpoint: string): UseFetchResult<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!endpoint) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get(endpoint);
      setData(response.data.data || response.data);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch data');
      setError(error);
      console.error(`Error fetching ${endpoint}:`, error);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    if (endpoint) {
      fetchData();
      return;
    }

    setData(null);
    setError(null);
    setLoading(false);
  }, [endpoint, fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};
