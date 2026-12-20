// Generate sitemap.xml and robots.txt from the routes prerendered by `ng build`.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE_URL = 'https://lupadevstudio.com';
const OUTPUT = 'dist/webapp';
const manifest = join(OUTPUT, 'prerendered-routes.json');

const routes = Object.keys(JSON.parse(readFileSync(manifest, 'utf8')).routes);
const english = routes.filter((route) => !/^\/fr(\/|$)/.test(route));

const urlOf = (route) => `${SITE_URL}${route === '/' ? '' : route}`;
const entries = english.map((route) => {
  const french = route === '/' ? '/fr' : `/fr${route}`;
  const alternates = [
    `    <xhtml:link rel="alternate" hreflang="en" href="${urlOf(route)}"/>`,
    `    <xhtml:link rel="alternate" hreflang="fr" href="${urlOf(french)}"/>`,
  ].join('\n');
  return [route, french]
    .map((url) => `  <url>\n    <loc>${urlOf(url)}</loc>\n${alternates}\n  </url>`)
    .join('\n');
});

writeFileSync(
  join(OUTPUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
);
writeFileSync(join(OUTPUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
// The manifest is only useful for this script.
rmSync(manifest);
console.log(`Sitemap generated with ${english.length * 2} URLs.`);
