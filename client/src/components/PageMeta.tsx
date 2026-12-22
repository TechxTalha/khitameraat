import { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description: string;
  canonicalPath?: string;
}

const SITE_ORIGIN = 'https://www.khitameraat.com';

export function PageMeta({ title, description, canonicalPath = '/' }: PageMetaProps) {
  useEffect(() => {
    const fullTitle = title.includes('KHI Tameraat') ? title : `${title} | KHI Tameraat`;
    document.title = 'KHI Tameraat';

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', fullTitle);
    setMeta('meta[property="og:description"]', description);

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
      canonical.setAttribute('href', `${SITE_ORIGIN}${cleanPath}`);
    }
  }, [title, description, canonicalPath]);

  return null;
}
