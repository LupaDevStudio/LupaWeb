import { Injectable, computed, inject } from '@angular/core';

import { DataLoader } from './data.loader';
import { I18nService } from './i18n.service';
import { PrivacyPolicy } from './models';
import { resolvePrivacyPolicy } from './privacy';

/** Editorial content (games, news, legal notice) in the current language. */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly i18n = inject(I18nService);
  private readonly loader = inject(DataLoader);
  private readonly current = computed(() => this.loader.data()[this.i18n.lang()]);

  /** All games, most recent first, or `undefined` while loading. */
  readonly games = computed(() => this.current()?.games);

  /** All news, most recent first, or `undefined` while loading. */
  readonly news = computed(() => this.current()?.news);

  /** Legal notice, or `undefined` while loading. */
  readonly legal = computed(() => this.current()?.legal);

  /** Privacy policy of a game (its own one, or the default one), or `undefined` if none. */
  privacyPolicy(gameId: string): PrivacyPolicy | undefined {
    const game = this.gamesById().get(gameId);
    return game ? resolvePrivacyPolicy(this.current()?.privacy ?? {}, game) : undefined;
  }

  /** Games indexed by id. */
  readonly gamesById = computed(() => new Map((this.games() ?? []).map((game) => [game.id, game])));
}
