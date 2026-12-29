import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from './AppShell';

export interface PrerenderMeta {
  title: string;
  description: string;
  canonicalPath: string;
}

export const PRERENDER_ROUTES: Record<string, PrerenderMeta> = {
  '/': {
    title: 'KHI Tameraat — Construction, Renovation & Design Excellence',
    description:
      'KHI Tameraat (PVT) LTD delivers turnkey residential & commercial construction, renovation, and 3D architectural design all across Punjab.',
    canonicalPath: '/',
  },
  '/services': {
    title: 'Services | KHI Tameraat',
    description:
      "Explore KHI Tameraat's residential & commercial construction, renovation, and 3D architectural design services.",
    canonicalPath: '/services',
  },
  '/projects': {
    title: 'Projects | KHI Tameraat',
    description:
      'Browse completed, ongoing, and upcoming residential & commercial construction projects by KHI Tameraat.',
    canonicalPath: '/projects',
  },
  '/about': {
    title: 'About Us | KHI Tameraat',
    description:
      'Discover KHI Tameraat (PVT) LTD — our vision, mission, goal, leadership directors, and civil engineering practice across Punjab.',
    canonicalPath: '/about',
  },
  '/testimonials': {
    title: 'Client Testimonials | KHI Tameraat',
    description: 'Read verified client reviews and project feedback for KHI Tameraat (PVT) LTD.',
    canonicalPath: '/testimonials',
  },
  '/contact': {
    title: 'Contact Us | KHI Tameraat',
    description:
      'Contact KHI Tameraat (PVT) LTD in Rawalpindi for construction, renovation, and architectural design quotes.',
    canonicalPath: '/contact',
  },
  '/consultation': {
    title: 'Free Civil Consultation | KHI Tameraat',
    description:
      'Request a free WhatsApp or phone civil engineering consultation across Punjab with KHI Tameraat (PVT) LTD.',
    canonicalPath: '/consultation',
  },
  '/404': {
    title: 'Page Not Found | KHI Tameraat',
    description: 'The requested page could not be found on khitameraat.com.',
    canonicalPath: '/404',
  },
};

export function renderRoute(url: string) {
  const html = renderToString(
    <StaticRouter location={url}>
      <AppShell />
    </StaticRouter>
  );
  const meta = PRERENDER_ROUTES[url] ?? PRERENDER_ROUTES['/'];
  return { html, meta };
}
