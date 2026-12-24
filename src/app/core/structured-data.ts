import { toIsoDate } from './dates';
import { CONTACT_EMAIL, SOCIAL_LINKS } from './links';
import { Game, Lang, News } from './models';

export const SITE_NAME = 'LupaDevStudio';
export const SITE_URL = 'https://lupadevstudio.com';
const LOGO = '/assets/lupa_logo.png';

/** Absolute URL of a site path (`/fr/news` → `https://lupadevstudio.com/fr/news`). */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized === '/' ? SITE_URL : `${SITE_URL}${normalized}`;
}

/** The studio, as an organisation. */
export function organization(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl(LOGO),
    email: CONTACT_EMAIL,
    sameAs: SOCIAL_LINKS.map((link) => link.url),
  };
}

/** The website itself. */
export function website(lang: Lang, homePath: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: absoluteUrl(homePath),
    inLanguage: lang,
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

/** Breadcrumb trail of a page, from the home page. */
export function breadcrumb(items: { name: string; path: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** A game of the studio. */
export function videoGame(game: Game, path: string): object {
  const stores = [game.GooglePlayLink, game.AppStoreLink, game.ItchIoLink].filter((url): url is string => !!url);
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: game.name,
    description: game.introductionSentence,
    url: absoluteUrl(path),
    image: absoluteUrl(game.bannerSource),
    gamePlatform: game.platforms,
    operatingSystem: game.platforms.join(', '),
    applicationCategory: 'GameApplication',
    datePublished: toIsoDate(game.date),
    author: { '@id': `${SITE_URL}/#organization` },
    publisher: { '@id': `${SITE_URL}/#organization` },
    sameAs: stores.length ? stores : undefined,
  };
}

/** A news article. */
export function article(news: News, path: string, lang: Lang): object {
  const published = toIsoDate(news.date);
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: news.name,
    description: news.shortDescription,
    image: absoluteUrl(news.vignetteSource),
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    inLanguage: lang,
    datePublished: published,
    dateModified: published,
    author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: absoluteUrl(LOGO) } },
  };
}
