import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const clientRoot = process.cwd();
const distDir = path.join(clientRoot, 'dist');
const ssrDir = path.join(clientRoot, 'dist-ssr');
const siteOrigin = 'https://www.khitameraat.com';

function escapeAttr(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  const template = await readFile(templatePath, 'utf8');

  const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-prerender.js')).href;
  const { PRERENDER_ROUTES, renderRoute } = await import(ssrEntryUrl);

  for (const route of Object.keys(PRERENDER_ROUTES)) {
    const { html, meta } = renderRoute(route);
    let page = template;

    page = page.replace(
      /<title>.*?<\/title>/is,
      `<title>${escapeHtml(meta.title)}</title>`
    );
    page = page.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeAttr(meta.description)}" />`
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
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeAttr(`${siteOrigin}${meta.canonicalPath}`)}" />`
    );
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
  console.log(`Pre-rendered ${Object.keys(PRERENDER_ROUTES).length} static routes into dist/.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
