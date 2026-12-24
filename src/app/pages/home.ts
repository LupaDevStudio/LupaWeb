import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ContentService } from '../core/content.service';
import { I18nService } from '../core/i18n.service';
import { GITHUB_URL } from '../core/links';
import { SeoService } from '../core/seo.service';
import { organization, website } from '../core/structured-data';
import { TranslatePipe } from '../core/translate.pipe';
import { LocalizePipe } from '../core/localize.pipe';
import { GameCard } from '../shared/game-card';
import { Icon } from '../shared/icon';
import { IconName } from '../shared/icons';
import { NewsCard } from '../shared/news-card';

const PHILOSOPHY_ICONS: IconName[] = ['code', 'book', 'message'];

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe, RouterLink, GameCard, NewsCard, Icon, TranslatePipe],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly content = inject(ContentService);
  private readonly i18n = inject(I18nService);

  protected readonly githubUrl = GITHUB_URL;

  protected readonly games = computed(() => this.content.games() ?? []);
  protected readonly featuredGames = computed(() => this.games().slice(0, 3));
  protected readonly heroGames = computed(() => this.games().slice(0, 3).reverse());
  protected readonly latestNews = computed(() => (this.content.news() ?? []).slice(0, 3));

  protected readonly stats = computed(() => [
    { value: String(this.games().length || '–'), label: 'home.stats.games' },
    { value: 'Android · iOS', label: 'home.stats.platforms' },
    { value: '100 %', label: 'home.stats.openSource' },
    { value: '2023', label: 'home.stats.founded' },
  ]);

  protected readonly philosophy = computed(() =>
    this.i18n.list('home.philosophy.items').map((text, index) => ({
      title: this.i18n.list('home.philosophy.titles')[index] ?? '',
      text,
      icon: PHILOSOPHY_ICONS[index] ?? 'sparkles',
    })),
  );

  constructor() {
    const seo = inject(SeoService);
    effect(() =>
      seo.update({
        title: this.i18n.t('home.seoTitle'),
        description: this.i18n.t('home.seoDescription'),
        structuredData: [organization(), website(this.i18n.lang(), this.i18n.path('/'))],
      }),
    );
  }
}
