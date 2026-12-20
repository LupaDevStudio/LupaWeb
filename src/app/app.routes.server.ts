import { RenderMode, ServerRoute } from '@angular/ssr';

import games from '../assets/content/app-content-en.json';
import news from '../assets/content/news-content-en.json';

const gameIds = Object.keys(games).map((id) => ({ id }));
const newsIds = Object.keys(news).map((id) => ({ id }));

/** Routes prerendered at build time, for each language prefix. */
function prerenderedRoutes(prefix: string): ServerRoute[] {
  return [
    { path: prefix || '', renderMode: RenderMode.Prerender },
    { path: `${prefix}/applications`.replace(/^\//, ''), renderMode: RenderMode.Prerender },
    {
      path: `${prefix}/applications/:id`.replace(/^\//, ''),
      renderMode: RenderMode.Prerender,
      getPrerenderParams: async () => gameIds,
    },
    { path: `${prefix}/news`.replace(/^\//, ''), renderMode: RenderMode.Prerender },
    {
      path: `${prefix}/news/:id`.replace(/^\//, ''),
      renderMode: RenderMode.Prerender,
      getPrerenderParams: async () => newsIds,
    },
    { path: `${prefix}/legal`.replace(/^\//, ''), renderMode: RenderMode.Prerender },
  ];
}

export const serverRoutes: ServerRoute[] = [
  ...prerenderedRoutes('fr'),
  ...prerenderedRoutes(''),
  // Unknown URLs and redirects are rendered in the browser from `index.csr.html`.
  { path: '**', renderMode: RenderMode.Client },
];
