import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ContentService } from '../core/content.service';
import { I18nService } from '../core/i18n.service';
import { SeoService } from '../core/seo.service';
import { breadcrumb, videoGame } from '../core/structured-data';
import { toStoryBlocks } from '../core/story';
import { TranslatePipe } from '../core/translate.pipe';
import { LocalizePipe } from '../core/localize.pipe';
import { GameCard } from '../shared/game-card';
import { Icon } from '../shared/icon';
import { NewsCard } from '../shared/news-card';
import { ScreenshotGallery } from '../shared/screenshot-gallery';
import { StoreButtons } from '../shared/store-buttons';
import { YoutubeEmbed } from '../shared/youtube-embed';
import { NotFound } from './not-found';

@Component({
  selector: 'app-game-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe, RouterLink, Icon, GameCard, NewsCard, StoreButtons, YoutubeEmbed, ScreenshotGallery, NotFound, TranslatePipe],
  templateUrl: './game-detail.html',
  styleUrl: './game-detail.scss',
})
export class GameDetail {
  private readonly content = inject(ContentService);

  /** Route parameter. */
  readonly id = input.required<string>();

  protected readonly loading = computed(() => this.content.games() === undefined);
  protected readonly game = computed(() => this.content.gamesById().get(this.id()));
  protected readonly hasPrivacyPolicy = computed(() => !!this.content.privacyPolicy(this.id()));
  protected readonly story = computed(() => toStoryBlocks(this.game()?.storyDescription ?? []));
  protected readonly news = computed(() => (this.content.news() ?? []).filter((news) => news.gameId === this.id()));
  protected readonly otherGames = computed(() =>
    (this.content.games() ?? []).filter((game) => game.id !== this.id()).slice(0, 3),
  );

  constructor() {
    const seo = inject(SeoService);
    const i18n = inject(I18nService);
    effect(() => {
      const game = this.game();
      if (!game) return;
      const platforms = game.platforms.join(` ${i18n.t('common.and')} `);
      const path = i18n.path(`/applications/${game.id}`);
      seo.update({
        title: i18n.t('game.seoTitle', { game: game.name, platforms }),
        description: game.introductionSentence,
        image: game.bannerSource,
        structuredData: [
          videoGame(game, path),
          breadcrumb([
            { name: i18n.t('nav.home'), path: i18n.path('/') },
            { name: i18n.t('nav.games'), path: i18n.path('/applications') },
            { name: game.name, path },
          ]),
        ],
      });
    });
  }
}
