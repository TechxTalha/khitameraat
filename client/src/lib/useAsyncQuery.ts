import { useCallback, useEffect, useState } from 'react';
import { getInitialQueryData, updateClientSsrData } from './ssrData';

interface QueryState<T> {
  resolvedKey: string;
  data: T | null;
  error: string | null;
}

export function useAsyncQuery<T>(
  queryKey: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
  enabled = true
) {
  const [nonce, setNonce] = useState(0);
  const fullKey = `${queryKey}::${nonce}`;
  const initialData = enabled && nonce === 0 ? getInitialQueryData<T>(queryKey) : undefined;
  const hasInitialData = initialData !== undefined;

  const [state, setState] = useState<QueryState<T>>(() =>
    initialData !== undefined
      ? { resolvedKey: fullKey, data: initialData, error: null }
      : { resolvedKey: '', data: null, error: null }
  );

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();

    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          updateClientSsrData(queryKey, data);
          setState({ resolvedKey: fullKey, data, error: null });
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          // Preserve valid SSR-hydrated content if background revalidation transiently fails
          if (hasInitialData) {
            return;
          }
          const message = err instanceof Error ? err.message : 'Unable to load data.';
          setState({ resolvedKey: fullKey, data: null, error: message });
        }
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey, enabled]);

  const retry = useCallback(() => setNonce((n) => n + 1), []);

  const isStateResolved = state.resolvedKey === fullKey;
  const data = isStateResolved ? state.data : (initialData ?? null);
  const error = isStateResolved ? state.error : null;
  const loading = enabled && !isStateResolved && !hasInitialData;

  return {
    data,
    error,
    loading,
    retry,
  };
}
