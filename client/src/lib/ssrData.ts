export const SSR_DATA_SCRIPT_ID = '__KHI_SSR_DATA__';

let serverSsrStore: Record<string, unknown> | null = null;
let clientSsrCache: Record<string, unknown> | null | undefined;

/**
 * Sets the per-route JSON cache used synchronously during SSR `renderToString`.
 */
export function setServerSsrData(data: Record<string, unknown> | null) {
  serverSsrStore = data;
}

function readClientSsrStore(): Record<string, unknown> | null {
  if (clientSsrCache !== undefined) {
    return clientSsrCache;
  }
  if (typeof document === 'undefined') {
    return null;
  }
  const el = document.getElementById(SSR_DATA_SCRIPT_ID);
  if (!el?.textContent) {
    clientSsrCache = null;
    return null;
  }
  try {
    const parsed = JSON.parse(el.textContent) as unknown;
    clientSsrCache =
      parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
  } catch {
    clientSsrCache = null;
  }
  return clientSsrCache;
}

/**
 * Updates the in-memory client hydration store after a live background fetch so returning to
 * a hydrated route renders the freshest data without flashing an older build-time snapshot.
 */
export function updateClientSsrData<T>(queryKey: string, value: T) {
  if (typeof document === 'undefined') return;
  const current = readClientSsrStore();
  if (!current || !Object.prototype.hasOwnProperty.call(current, queryKey)) {
    return;
  }
  current[queryKey] = value;
}

/**
 * Looks up pre-rendered / server-embedded query data matching a `useAsyncQuery` key.
 */
export function getInitialQueryData<T>(queryKey: string): T | undefined {
  const store = typeof document === 'undefined' ? serverSsrStore : readClientSsrStore();
  if (!store || !Object.prototype.hasOwnProperty.call(store, queryKey)) {
    return undefined;
  }
  return store[queryKey] as T;
}
