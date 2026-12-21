import { useCallback, useEffect, useState } from 'react';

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

  const [state, setState] = useState<QueryState<T>>({
    resolvedKey: '',
    data: null,
    error: null,
  });

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();

    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ resolvedKey: fullKey, data, error: null });
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          const message = err instanceof Error ? err.message : 'Unable to load data.';
          setState({ resolvedKey: fullKey, data: null, error: message });
        }
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey, enabled]);

  const retry = useCallback(() => setNonce((n) => n + 1), []);

  const loading = enabled && state.resolvedKey !== fullKey;
  return {
    data: state.resolvedKey === fullKey ? state.data : null,
    error: state.resolvedKey === fullKey ? state.error : null,
    loading,
    retry,
  };
}
