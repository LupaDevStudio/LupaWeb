import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, map, of, switchMap } from 'rxjs';

import { I18nService } from './i18n.service';
import { Game, LegalContent, News } from './models';

/** Loads the editorial content (games, news, legal notice) for the current language. */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);
  private readonly i18n = inject(I18nService);

  /** All games, in the order of the JSON file (most recent first), or `undefined` while loading. */
  readonly games = this.load<Record<string, Game>, Game[]>('app-content', (data) => Object.values(data));

  /** All news, in the order of the JSON file (most recent first), or `undefined` while loading. */
  readonly news = this.load<Record<string, News>, News[]>('news-content', (data) => Object.values(data));

  /** Legal notice, or `undefined` while loading. */
  readonly legal = this.load<LegalContent, LegalContent>('legal-content', (data) => data);

  /** Games indexed by id. */
  readonly gamesById = computed(() => new Map((this.games() ?? []).map((game) => [game.id, game])));

  private load<Raw, Result>(file: string, transform: (data: Raw) => Result) {
    const source$: Observable<Result | undefined> = toObservable(this.i18n.lang).pipe(
      switchMap((lang) =>
        this.http.get<Raw>(`assets/content/${file}-${lang}.json`).pipe(
          map(transform),
          catchError(() => of(undefined)),
        ),
      ),
    );
    return toSignal(source$, { initialValue: undefined });
  }
}
