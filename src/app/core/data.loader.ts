import { Injectable, PendingTasks, inject, signal } from '@angular/core';

import { Game, Lang, LegalContent, News, PrivacyPolicy } from './models';

export type Dictionary = Record<string, string | string[]>;

/** Everything displayed by the site in one language. */
export interface SiteData {
  dictionary: Dictionary;
  games: Game[];
  news: News[];
  legal: LegalContent;
  /** Privacy policies by game id, with an optional `default` entry shared by all games. */
  privacy: Record<string, PrivacyPolicy>;
}

/**
 * One loader per language. The JSON files are bundled as separate chunks,
 * so the same code works when prerendering at build time and in the browser.
 */
const LOADERS: Record<Lang, () => Promise<SiteData>> = {
  fr: async () => {
    const [dictionary, games, news, legal, privacy] = await Promise.all([
      import('../../assets/i18n/fr.json'),
      import('../../assets/content/app-content-fr.json'),
      import('../../assets/content/news-content-fr.json'),
      import('../../assets/content/legal-content-fr.json'),
      import('../../assets/content/privacy-content-fr.json'),
    ]);
    return toSiteData(dictionary.default, games.default, news.default, legal.default, privacy.default);
  },
  en: async () => {
    const [dictionary, games, news, legal, privacy] = await Promise.all([
      import('../../assets/i18n/en.json'),
      import('../../assets/content/app-content-en.json'),
      import('../../assets/content/news-content-en.json'),
      import('../../assets/content/legal-content-en.json'),
      import('../../assets/content/privacy-content-en.json'),
    ]);
    return toSiteData(dictionary.default, games.default, news.default, legal.default, privacy.default);
  },
};

function toSiteData(dictionary: unknown, games: unknown, news: unknown, legal: unknown, privacy: unknown): SiteData {
  return {
    dictionary: dictionary as Dictionary,
    // The JSON objects keep the display order (most recent first).
    games: Object.values(games as Record<string, Game>),
    news: Object.values(news as Record<string, News>),
    legal: legal as LegalContent,
    privacy: privacy as Record<string, PrivacyPolicy>,
  };
}

/** Loads and caches the data of each language. */
@Injectable({ providedIn: 'root' })
export class DataLoader {
  private readonly pendingTasks = inject(PendingTasks);
  private readonly loading = new Map<Lang, Promise<void>>();

  /** Data already loaded, by language. */
  readonly data = signal<Partial<Record<Lang, SiteData>>>({});

  /** Load the data of a language once; the returned promise resolves when it is available. */
  ensure(lang: Lang): Promise<void> {
    let promise = this.loading.get(lang);
    if (!promise) {
      // Keep the application "unstable" while loading, so prerendering waits for the data.
      const done = this.pendingTasks.add();
      promise = LOADERS[lang]()
        .then((data) => this.data.update((current) => ({ ...current, [lang]: data })))
        .finally(done);
      this.loading.set(lang, promise);
    }
    return promise;
  }
}
