// Post-build steps for Netlify:
// - generate sitemap.xml and robots.txt from the routes prerendered by `ng build`;
// - create 404.html, served by Netlify with a real 404 status for unknown URLs.
import { copyFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE_URL = 'https://lupadevstudio.com';
const OUTPUT = 'dist/webapp';
const manifest = join(OUTPUT, 'prerendered-routes.json');

const routes = new Set(Object.keys(JSON.parse(readFileSync(manifest, 'utf8')).routes));

const urlOf = (route) => `${SITE_URL}${route === '/' ? '' : route}`;
const isFrench = (route) => /^\/fr(\/|$)/.test(route);
const toEnglish = (route) => route.replace(/^\/fr/, '') || '/';
const toFrench = (route) => (route === '/' ? '/fr' : `/fr${route}`);

const entries = [...routes].map((route) => {
  const versions = { en: isFrench(route) ? toEnglish(route) : route, fr: isFrench(route) ? route : toFrench(route) };
  // Only list the language versions that were actually prerendered.
  const alternates = Object.entries(versions)
    .filter(([, url]) => routes.has(url))
    .map(([lang, url]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${urlOf(url)}"/>`);
  return `  <url>\n    <loc>${urlOf(route)}</loc>\n${alternates.join('\n')}\n  </url>`;
});

writeFileSync(
  join(OUTPUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
);
writeFileSync(join(OUTPUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
// The manifest is only useful for this script.
rmSync(manifest);
console.log(`Sitemap generated with ${entries.length} URLs.`);

// The client-side shell renders the "not found" page for any unknown URL.
copyFileSync(join(OUTPUT, 'index.csr.html'), join(OUTPUT, '404.html'));
console.log('404.html created.');
