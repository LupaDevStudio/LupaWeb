import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';

import { DataLoader } from './data.loader';
import { Lang } from './models';

const STORAGE_KEY = 'lupa-lang';
export const DEFAULT_LANG: Lang = 'en';
export const SUPPORTED_LANGS: readonly Lang[] = ['en', 'fr'];

/** Language of a URL: French URLs start with `/fr`, the others are in English. */
export function langFromUrl(url: string): Lang {
  return /^\/fr(\/|\?|#|$)/.test(url) ? 'fr' : DEFAULT_LANG;
}

/** Remove the language prefix of a URL: `/fr/news?tag=x` becomes `/news?tag=x`. */
export function stripLang(url: string): string {
  const stripped = url.replace(/^\/fr(?=\/|\?|#|$)/, '');
  return stripped.startsWith('/') ? stripped : `/${stripped}`;
}

/** Add the prefix of a language to a URL without prefix. */
export function withLang(url: string, lang: Lang): string {
  if (lang === DEFAULT_LANG) return url;
  return url === '/' ? '/fr' : `/fr${url}`;
}

/** Signal-based translation service. The language always follows the URL. */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly loader = inject(DataLoader);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly supported = SUPPORTED_LANGS;
  readonly lang = signal<Lang>(DEFAULT_LANG);

  /** Path of the current page, without query string. */
  private readonly currentPath = signal('/');

  private readonly dictionary = computed(() => this.loader.data()[this.lang()]?.dictionary ?? {});

  constructor() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.use(langFromUrl(event.url));
      } else if (event instanceof NavigationEnd) {
        this.currentPath.set(event.urlAfterRedirects.split(/[?#]/)[0] || '/');
      }
    });
    effect(() => {
      this.document.documentElement.lang = this.lang();
    });
  }

  /** Select the language of a URL, waiting for its data. Used before the first render. */
  init(url: string): Promise<void> {
    return this.use(langFromUrl(url));
  }

  /**
   * Language explicitly chosen by the visitor, or French for a French-speaking
   * browser that has not chosen yet. Browser only.
   *
   * Without explicit choice, French pages are never redirected to English,
   * so that crawlers can index both languages.
   */
  preferredLang(): Lang | null {
    if (!this.isBrowser) return null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && (SUPPORTED_LANGS as readonly string[]).includes(saved)) return saved as Lang;
    } catch {
      // Storage can be unavailable (private mode, disabled cookies).
    }
    return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : null;
  }

  /** Path of the current page in another language. */
  alternatePath(lang: Lang): string {
    return withLang(stripLang(this.currentPath()), lang);
  }

  /** Save the language chosen by the visitor. */
  remember(lang: Lang): void {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors.
    }
  }

  /** Switch to another language, keeping the current page. */
  switchTo(lang: Lang): void {
    this.remember(lang);
    this.router.navigateByUrl(withLang(stripLang(this.router.url), lang));
  }

  /** Prefix an internal path with the current language. */
  path(path: string): string {
    return withLang(path, this.lang());
  }

  /** Translate a key, replacing `{name}` placeholders with the given parameters. */
  t(key: string, params?: Record<string, string | number>): string {
    const value = this.dictionary()[key];
    let text = typeof value === 'string' ? value : key;
    if (params) {
      for (const [name, replacement] of Object.entries(params)) {
        text = text.replaceAll(`{${name}}`, String(replacement));
      }
    }
    return text;
  }

  /** Translate a key whose value is a list of strings. */
  list(key: string): string[] {
    const value = this.dictionary()[key];
    return Array.isArray(value) ? value : [];
  }

  private use(lang: Lang): Promise<void> {
    this.lang.set(lang);
    return this.loader.ensure(lang);
  }
}
