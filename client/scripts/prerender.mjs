import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const clientRoot = process.cwd();
const distDir = path.join(clientRoot, 'dist');
const ssrDir = path.join(clientRoot, 'dist-ssr');
const siteOrigin = 'https://www.khitameraat.com';
const defaultOgImage = '/images/homepageimage.webp';
const defaultOgImageAlt =
  'KHI Tameraat (PVT) LTD luxury residential architecture and civil construction in Punjab';

const ROUTE_SSR_KEYS = {
  '/': [
    'home-featured-projects',
    'home-featured-testimonials',
    'home-partner-brands',
    'public:ai-config',
  ],
  '/services': ['public:ai-config'],
  '/projects': ['projects::::0', 'public:ai-config'],
  '/about': ['team-roster', 'team-roles', 'public:ai-config'],
  '/testimonials': ['all-testimonials', 'public:ai-config'],
  '/contact': ['public:ai-config'],
  '/consultation': ['public:ai-config'],
  '/404': [],
};

function escapeAttr(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeJsonScript(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function toAbsoluteUrl(rawUrlOrPath) {
  if (/^https?:\/\//i.test(rawUrlOrPath)) {
    return rawUrlOrPath;
  }
  const normalized = rawUrlOrPath.startsWith('/') ? rawUrlOrPath : `/${rawUrlOrPath}`;
  return `${siteOrigin}${normalized}`;
}

async function fetchJsonWithTimeout(url, timeoutMs = 2500) {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  return response.json();
}

async function resolvePrerenderApiOrigin() {
  const explicitOrigin = process.env.PRERENDER_API_ORIGIN?.trim().replace(/\/+$/, '');
  if (explicitOrigin) {
    return explicitOrigin;
  }

  // Skip probing localhost ports automatically inside stateless CI environments
  if (process.env.CI) {
    return null;
  }

  for (const candidate of ['http://127.0.0.1:8080', 'http://127.0.0.1:8081']) {
    try {
      await fetchJsonWithTimeout(`${candidate}/api/v1/ai/config`, 1200);
      return candidate;
    } catch {
      // Try next local candidate
    }
  }

  return null;
}

async function loadPublicSsrDatasets() {
  const origin = await resolvePrerenderApiOrigin();
  if (!origin) {
    return { origin: null, datasets: {} };
  }

  const endpointMap = {
    'home-featured-projects': '/api/v1/projects?featured=true&size=6',
    'projects::::0': '/api/v1/projects?page=0&size=9',
    'team-roster': '/api/v1/team',
    'team-roles': '/api/v1/team/roles',
    'all-testimonials': '/api/v1/testimonials',
    'home-partner-brands': '/api/v1/brands',
    'public:ai-config': '/api/v1/ai/config',
  };

  const entries = Object.entries(endpointMap);
  const results = await Promise.allSettled(
    entries.map(([, apiPath]) => fetchJsonWithTimeout(`${origin}${apiPath}`, 3500))
  );

  const datasets = {};
  results.forEach((res, idx) => {
    const [key] = entries[idx];
    if (res.status === 'fulfilled') {
      datasets[key] = res.value;
    }
  });

  if (datasets['all-testimonials']) {
    datasets['home-featured-testimonials'] = datasets['all-testimonials'];
  }

  return { origin, datasets };
}

function pickRouteSsrData(route, allDatasets) {
  const keys = ROUTE_SSR_KEYS[route] ?? [];
  const picked = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(allDatasets, key)) {
      picked[key] = allDatasets[key];
    }
  }
  return picked;
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  const template = await readFile(templatePath, 'utf8');

  // Preserve the pure Vite shell template (no route HTML inside #root) for /admin and Spring dynamic routes
  await writeFile(path.join(distDir, '_shell.html'), template, 'utf8');

  const [{ origin, datasets }, ssrModule] = await Promise.all([
    loadPublicSsrDatasets(),
    import(pathToFileURL(path.join(ssrDir, 'entry-prerender.js')).href),
  ]);
  const { PRERENDER_ROUTES, renderRoute } = ssrModule;

  for (const route of Object.keys(PRERENDER_ROUTES)) {
    const routeSsrData = pickRouteSsrData(route, datasets);
    const hasRouteSsrData = Object.keys(routeSsrData).length > 0;
    const { html, meta } = renderRoute(route, hasRouteSsrData ? routeSsrData : null);

    const canonicalUrl = `${siteOrigin}${meta.canonicalPath}`;
    const ogImageUrl = toAbsoluteUrl(meta.ogImage ?? defaultOgImage);
    const ogImageAlt = meta.ogImageAlt ?? defaultOgImageAlt;
    const robotsDirective = meta.noindex ? 'noindex, nofollow' : 'index, follow';

    let page = template;

    page = page.replace(/<title>.*?<\/title>/is, `<title>${escapeAttr(meta.title)}</title>`);
    page = page.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeAttr(meta.description)}" />`
    );
    page = page.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${robotsDirective}" />`
    );
    page = page.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
    );
    page = page.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
    );
    page = page.replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
    );
    page = page.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`
    );
    page = page.replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:alt" content="${escapeAttr(ogImageAlt)}" />`
    );
    page = page.replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
    );
    page = page.replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
    );
    page = page.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`
    );
    page = page.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
    );

    const headScripts = [];
    if (meta.jsonLd) {
      headScripts.push(
        `    <script id="page-jsonld" type="application/ld+json">${escapeJsonScript(meta.jsonLd)}</script>`
      );
    }
    if (hasRouteSsrData) {
      headScripts.push(
        `    <script id="__KHI_SSR_DATA__" type="application/json">${escapeJsonScript(routeSsrData)}</script>`
      );
    }
    if (headScripts.length > 0) {
      page = page.replace('</head>', `${headScripts.join('\n')}\n  </head>`);
    }

    page = page.replace(
      '<div id="root"></div>',
      `<div id="root" data-prerendered-route="${escapeAttr(route)}">${html}</div>`
    );

    if (route === '/') {
      await writeFile(path.join(distDir, 'index.html'), page, 'utf8');
    } else if (route === '/404') {
      await writeFile(path.join(distDir, '404.html'), page, 'utf8');
    } else {
      const routeDir = path.join(distDir, route.replace(/^\/+/, ''));
      await mkdir(routeDir, { recursive: true });
      await writeFile(path.join(routeDir, 'index.html'), page, 'utf8');
    }
  }

  await rm(ssrDir, { recursive: true, force: true });
  const hydratedKeysCount = Object.keys(datasets).length;
  console.log(
    `Pre-rendered ${Object.keys(PRERENDER_ROUTES).length} static routes into dist/` +
      (origin ? ` (hydrated ${hydratedKeysCount} API dataset(s) from ${origin}).` : ' (no live API origin; skeleton shell fallback).')
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
