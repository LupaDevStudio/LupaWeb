import { RenderMode, ServerRoute } from '@angular/ssr';

import games from '../assets/content/app-content-en.json';
import news from '../assets/content/news-content-en.json';
import privacyEn from '../assets/content/privacy-content-en.json';
import privacyFr from '../assets/content/privacy-content-fr.json';
import { gamesWithPrivacyPolicy } from './core/privacy';

const gameIds = Object.keys(games).map((id) => ({ id }));
const newsIds = Object.keys(news).map((id) => ({ id }));

/** Games with a privacy policy in a language. */
function privacyIds(policies: Record<string, unknown>): { id: string }[] {
  return gamesWithPrivacyPolicy(policies, Object.keys(games)).map((id) => ({ id }));
}

/** Routes prerendered at build time, for each language prefix. */
function prerenderedRoutes(prefix: string, privacy: Record<string, unknown>): ServerRoute[] {
  return [
    { path: prefix || '', renderMode: RenderMode.Prerender },
    { path: `${prefix}/applications`.replace(/^\//, ''), renderMode: RenderMode.Prerender },
    {
      path: `${prefix}/applications/:id`.replace(/^\//, ''),
      renderMode: RenderMode.Prerender,
      getPrerenderParams: async () => gameIds,
    },
    {
      path: `${prefix}/applications/:id/privacy`.replace(/^\//, ''),
      renderMode: RenderMode.Prerender,
      getPrerenderParams: async () => privacyIds(privacy),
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
  ...prerenderedRoutes('fr', privacyFr),
  ...prerenderedRoutes('', privacyEn),
  // Unknown URLs and redirects are rendered in the browser from `index.csr.html`.
  { path: '**', renderMode: RenderMode.Client },
];
