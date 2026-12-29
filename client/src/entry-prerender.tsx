import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from './AppShell';
import {
  ABOUT_PAGE_JSONLD,
  CONSULTATION_PAGE_JSONLD,
  CONTACT_PAGE_JSONLD,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  HOME_PAGE_JSONLD,
  PROJECTS_PAGE_JSONLD,
  SERVICES_PAGE_JSONLD,
  TESTIMONIALS_PAGE_JSONLD,
} from './lib/seo';
import { setServerSsrData } from './lib/ssrData';

export interface PrerenderMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
  ogImageAlt?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export const PRERENDER_ROUTES: Record<string, PrerenderMeta> = {
  '/': {
    title: 'KHI Tameraat (PVT) LTD | Architecture, Engineering & Construction',
    description:
      'Building Dreams, Creating Realities. KHI Tameraat delivers bespoke residential homes, commercial buildings, renovation, and 3D architectural design all across Punjab.',
    canonicalPath: '/',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    jsonLd: HOME_PAGE_JSONLD,
  },
  '/services': {
    title: 'Services | KHI Tameraat',
    description:
      'Explore KHI Tameraat services: residential and commercial construction, renovation and remodeling, and architectural 3D design all across Punjab.',
    canonicalPath: '/services',
    ogImage: '/images/service-design.webp',
    ogImageAlt: '3D architectural design and turnkey construction planning by KHI Tameraat',
    jsonLd: SERVICES_PAGE_JSONLD,
  },
  '/projects': {
    title: 'Portfolio & Built Projects | KHI Tameraat',
    description:
      'Explore completed residential houses, educational complexes, and architectural builds delivered by KHI Tameraat all across Punjab.',
    canonicalPath: '/projects',
    ogImage: '/images/hero-residence.webp',
    ogImageAlt: 'Completed custom residential villa portfolio by KHI Tameraat in Punjab',
    jsonLd: PROJECTS_PAGE_JSONLD,
  },
  '/about': {
    title: 'About Us | KHI Tameraat',
    description:
      'Discover KHI Tameraat (PVT) LTD — our vision, mission, goal, leadership directors, and engineering practice shaping Pakistan.',
    canonicalPath: '/about',
    ogImage: '/images/execution-architecture.webp',
    ogImageAlt: 'KHI Tameraat leadership, engineering charter, and architectural studio practice',
    jsonLd: ABOUT_PAGE_JSONLD,
  },
  '/testimonials': {
    title: 'Client Testimonials | KHI Tameraat',
    description:
      'Read verified client reviews for KHI Tameraat residential construction, commercial plazas, and home renovations.',
    canonicalPath: '/testimonials',
    ogImage: '/images/execution-handover.webp',
    ogImageAlt: 'Client handover and verified homeowner reviews for KHI Tameraat',
    jsonLd: TESTIMONIALS_PAGE_JSONLD,
  },
  '/contact': {
    title: 'Contact & Studio Inquiry | KHI Tameraat',
    description:
      'Reach KHI Tameraat (PVT) LTD in Satellite Town, Rawalpindi for general construction queries, collaborations, architectural advice, or turnkey consultations.',
    canonicalPath: '/contact',
    ogImage: '/images/studio-consultation.webp',
    ogImageAlt: 'Contact KHI Tameraat Rawalpindi architecture and civil engineering office',
    jsonLd: CONTACT_PAGE_JSONLD,
  },
  '/consultation': {
    title: 'Free Civil Consultation | WhatsApp & Phone | KHI Tameraat',
    description:
      'Request a free civil engineering consultation by WhatsApp or phone across Punjab with KHI Tameraat (PVT) LTD.',
    canonicalPath: '/consultation',
    ogImage: '/images/consultation-brief.webp',
    ogImageAlt: 'Free civil engineering and residential plot consultation with KHI Tameraat',
    jsonLd: CONSULTATION_PAGE_JSONLD,
  },
  '/404': {
    title: 'Page Not Found | KHI Tameraat',
    description: 'The requested page could not be found on khitameraat.com.',
    canonicalPath: '/404',
    noindex: true,
  },
};

export function renderRoute(url: string, ssrData: Record<string, unknown> | null = null) {
  setServerSsrData(ssrData);
  try {
    const html = renderToString(
      <StaticRouter location={url}>
        <AppShell />
      </StaticRouter>
    );
    const meta = PRERENDER_ROUTES[url] ?? PRERENDER_ROUTES['/'];
    return { html, meta };
  } finally {
    setServerSsrData(null);
  }
}
