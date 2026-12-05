"use client";

import { useCallback, useEffect, useState } from "react";

import { getErrorMessage } from "@/lib/errors";

export interface ApiQueryResult<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Minimal data-fetching layer shared by the domain hooks.
 *
 * The caller passes a memoised fetcher (`useCallback`), so a new fetcher
 * identity means "the query changed" and triggers a fresh request. Loading,
 * error and success states live here once instead of in every screen.
 */
export function useApiQuery<T>(fetcher: () => Promise<T>): ApiQueryResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await fetcher();

        if (isActive) {
          setData(result);
        }
      } catch (requestError: unknown) {
        if (isActive) {
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      isActive = false;
    };
  }, [fetcher, attempt]);

  const refetch = useCallback(() => setAttempt((value) => value + 1), []);

  return { data, isLoading, error, refetch };
}
