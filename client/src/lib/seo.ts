import { GOOGLE_REVIEWS } from '../data/googleReviews';

export const SITE_ORIGIN = 'https://www.khitameraat.com';
export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
export const DEFAULT_OG_IMAGE = '/images/homepageimage.webp';
export const DEFAULT_OG_IMAGE_ALT =
  'KHI Tameraat (PVT) LTD luxury residential architecture and civil construction in Punjab';

export interface BreadcrumbCrumb {
  name: string;
  path: string;
}

export function normalizeSeoPath(rawPath: string): string {
  const withSlash = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  if (withSlash.length > 1 && withSlash.endsWith('/')) {
    return withSlash.slice(0, -1);
  }
  return withSlash;
}

export function toAbsoluteSeoUrl(rawUrlOrPath: string): string {
  if (/^https?:\/\//i.test(rawUrlOrPath)) {
    return rawUrlOrPath;
  }
  return `${SITE_ORIGIN}${normalizeSeoPath(rawUrlOrPath)}`;
}

export function formatSeoTitle(title: string): string {
  return title.includes('KHI Tameraat') ? title : `${title} | KHI Tameraat`;
}

export function buildBreadcrumbJsonLd(crumbs: readonly BreadcrumbCrumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${SITE_ORIGIN}${normalizeSeoPath(crumb.path)}`,
    })),
  };
}

export const HOME_PAGE_JSONLD: Record<string, unknown>[] = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'KHI Tameraat (PVT) LTD',
    url: `${SITE_ORIGIN}/`,
    publisher: { '@id': ORGANIZATION_ID },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'KHI Tameraat (PVT) LTD | Architecture, Engineering & Construction',
    url: `${SITE_ORIGIN}/`,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
  },
];

export const SERVICES_PAGE_JSONLD: Record<string, unknown>[] = [
  buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
  ]),
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Architecture, Civil Engineering & Turnkey Construction',
    provider: { '@id': ORGANIZATION_ID },
    areaServed: { '@type': 'State', name: 'Punjab' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Construction & Architectural Practice',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Residential & Commercial Turnkey Construction',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Grey Structure Contracting & Supervision',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: '3D Architectural Design & Structural Engineering',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Renovation & Interior Remodeling',
          },
        },
      ],
    },
  },
];

export const PROJECTS_PAGE_JSONLD: Record<string, unknown>[] = [
  buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Projects', path: '/projects' },
  ]),
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Portfolio & Built Projects',
    url: `${SITE_ORIGIN}/projects`,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
  },
];

export const ABOUT_PAGE_JSONLD: Record<string, unknown>[] = [
  buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
  ]),
  {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About KHI Tameraat (PVT) LTD',
    url: `${SITE_ORIGIN}/about`,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': ORGANIZATION_ID },
  },
];

export const TESTIMONIALS_PAGE_JSONLD: Record<string, unknown>[] = [
  buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Client Testimonials', path: '/testimonials' },
  ]),
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Client Testimonials | KHI Tameraat',
    url: `${SITE_ORIGIN}/testimonials`,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': ORGANIZATION_ID },
  },
  ...GOOGLE_REVIEWS.filter((r) => Boolean(r.text))
    .slice(0, 6)
    .map((review) => ({
      '@context': 'https://schema.org',
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: review.reviewerName,
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating,
        bestRating: 5,
      },
      reviewBody: review.text,
      itemReviewed: { '@id': ORGANIZATION_ID },
    })),
];

export const CONTACT_PAGE_JSONLD: Record<string, unknown>[] = [
  buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Contact Us', path: '/contact' },
  ]),
  {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact & Studio Inquiry | KHI Tameraat',
    url: `${SITE_ORIGIN}/contact`,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': ORGANIZATION_ID },
  },
];

export const CONSULTATION_PAGE_JSONLD: Record<string, unknown>[] = [
  buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Free Consultation', path: '/consultation' },
  ]),
  {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Free Civil Consultation | WhatsApp & Phone | KHI Tameraat',
    url: `${SITE_ORIGIN}/consultation`,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': ORGANIZATION_ID },
  },
];
