import { apiUrl } from './api';

export type SiteEventType =
  | 'PAGE_VIEW'
  | 'WHATSAPP_OPEN'
  | 'WHATSAPP_CLICK'
  | 'CALL_CLICK'
  | 'EMAIL_CLICK'
  | 'POPUP_SHOWN'
  | 'POPUP_DISMISSED'
  | 'POPUP_SUBMITTED'
  | 'AI_CHAT_OPEN'
  | 'AI_CHAT_MESSAGE'
  | 'AI_CHAT_LEAD';

const SESSION_UTM_KEY = 'khitameraat_utm_source';
let lastPageViewPath = '';
let lastPageViewTimestamp = 0;

function readExternalReferrerHost(): string | undefined {
  if (typeof window === 'undefined' || !document.referrer) return undefined;
  try {
    const refUrl = new URL(document.referrer);
    const host = refUrl.hostname.toLowerCase().replace(/^www\./, '');
    const currentHost = window.location.hostname.toLowerCase().replace(/^www\./, '');
    if (!host || host === currentHost || host === 'localhost' || host === '127.0.0.1') {
      return undefined;
    }
    return host.slice(0, 120);
  } catch {
    return undefined;
  }
}

function resolveUtmSource(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const params = new URLSearchParams(window.location.search);
    const rawUtm = params.get('utm_source')?.trim();
    if (rawUtm) {
      const cleaned = rawUtm.slice(0, 80);
      window.sessionStorage.setItem(SESSION_UTM_KEY, cleaned);
      return cleaned;
    }
    const stored = window.sessionStorage.getItem(SESSION_UTM_KEY);
    return stored ? stored.slice(0, 80) : undefined;
  } catch {
    return undefined;
  }
}

/** Fires an anonymous non-blocking first-party analytics event (`sendBeacon` with `keepalive` fallback). */
export function trackSiteEvent(eventType: SiteEventType, options?: { path?: string; targetLabel?: string }): void {
  if (typeof window === 'undefined') return;

  const rawPath = options?.path ?? window.location.pathname ?? '/';
  if (rawPath.startsWith('/admin')) return;

  const payload = JSON.stringify({
    eventType,
    path: rawPath.slice(0, 255),
    targetLabel: options?.targetLabel?.slice(0, 160),
    referrerHost: readExternalReferrerHost(),
    utmSource: resolveUtmSource(),
  });

  const endpoint = apiUrl('/api/v1/events');

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      if (navigator.sendBeacon(endpoint, blob)) {
        return;
      }
    }

    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics must never interrupt user actions
  }
}

/** Tracks route page views cleanly while deduping React StrictMode immediate double mounts. */
export function trackPageView(pathname: string): void {
  if (typeof window === 'undefined' || pathname.startsWith('/admin')) return;

  const now = Date.now();
  if (pathname === lastPageViewPath && now - lastPageViewTimestamp < 1500) {
    return;
  }
  lastPageViewPath = pathname;
  lastPageViewTimestamp = now;

  trackSiteEvent('PAGE_VIEW', { path: pathname });
}
