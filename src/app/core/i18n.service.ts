import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';

import { Lang } from './models';

type Dictionary = Record<string, string | string[]>;

const STORAGE_KEY = 'lupa-lang';
const SUPPORTED: readonly Lang[] = ['fr', 'en'];

/** Detect the initial language from the saved choice, then from the browser. */
function detectLanguage(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && (SUPPORTED as readonly string[]).includes(saved)) {
      return saved as Lang;
    }
  } catch {
    // Storage can be unavailable (private mode, disabled cookies).
  }
  return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

/** Lightweight signal-based translation service. */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);

  readonly supported = SUPPORTED;
  readonly lang = signal<Lang>(detectLanguage());

  private readonly dictionary = toSignal(
    toObservable(this.lang).pipe(
      switchMap((lang) =>
        this.http.get<Dictionary>(`assets/i18n/${lang}.json`).pipe(catchError(() => of<Dictionary>({}))),
      ),
    ),
    { initialValue: {} as Dictionary },
  );

  /** True once the dictionary of the current language has been loaded. */
  readonly ready = computed(() => Object.keys(this.dictionary()).length > 0);

  constructor() {
    effect(() => {
      const lang = this.lang();
      this.document.documentElement.lang = lang;
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // Ignore storage errors.
      }
    });
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
  }

  /** Translate a key, replacing `{name}` placeholders with the given parameters. */
  t(key: string, params?: Record<string, string | number>): string {
    const value = this.dictionary()[key];
    let text = typeof value === 'string' ? value : this.ready() ? key : '';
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
}
