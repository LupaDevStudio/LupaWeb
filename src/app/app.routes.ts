import { Routes } from '@angular/router';

import { Home } from './pages/home';

/** Pages of the site, served without prefix in English and under `/fr` in French. */
const pages: Routes = [
  { path: '', component: Home },
  { path: 'applications', loadComponent: () => import('./pages/games').then((m) => m.Games) },
  { path: 'applications/:id', loadComponent: () => import('./pages/game-detail').then((m) => m.GameDetail) },
  { path: 'applications/:id/privacy', loadComponent: () => import('./pages/privacy').then((m) => m.Privacy) },
  { path: 'games', redirectTo: 'applications', pathMatch: 'full' },
  { path: 'games/:id', redirectTo: 'applications/:id' },
  { path: 'news', loadComponent: () => import('./pages/news').then((m) => m.NewsList) },
  { path: 'news/:id', loadComponent: () => import('./pages/news-detail').then((m) => m.NewsDetail) },
  { path: 'legal', loadComponent: () => import('./pages/legal').then((m) => m.Legal) },
  { path: '**', loadComponent: () => import('./pages/not-found').then((m) => m.NotFound) },
];

export const routes: Routes = [
  { path: 'fr', children: pages },
  { path: '', children: pages },
];
