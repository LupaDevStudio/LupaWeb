import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ContentService } from '../core/content.service';
import { I18nService } from '../core/i18n.service';
import { SeoService } from '../core/seo.service';
import { article, breadcrumb } from '../core/structured-data';
import { TranslatePipe } from '../core/translate.pipe';
import { LocalizePipe } from '../core/localize.pipe';
import { Icon } from '../shared/icon';
import { NewsCard } from '../shared/news-card';
import { StoreButtons } from '../shared/store-buttons';
import { NotFound } from './not-found';

@Component({
  selector: 'app-news-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe, RouterLink, Icon, NewsCard, StoreButtons, NotFound, TranslatePipe],
  templateUrl: './news-detail.html',
  styleUrl: './news-detail.scss',
})
export class NewsDetail {
  private readonly content = inject(ContentService);

  /** Route parameter. */
  readonly id = input.required<string>();

  protected readonly loading = computed(() => this.content.news() === undefined);
  private readonly index = computed(() => (this.content.news() ?? []).findIndex((news) => news.id === this.id()));
  protected readonly news = computed(() => this.content.news()?.[this.index()]);
  protected readonly game = computed(() => {
    const news = this.news();
    return news ? this.content.gamesById().get(news.gameId) : undefined;
  });
  /** The list is sorted from the most recent, so "newer" is the previous item. */
  protected readonly newer = computed(() => (this.index() > 0 ? this.content.news()?.[this.index() - 1] : undefined));
  protected readonly older = computed(() => (this.index() >= 0 ? this.content.news()?.[this.index() + 1] : undefined));
  protected readonly related = computed(() => {
    const news = this.news();
    return (this.content.news() ?? []).filter((item) => item.gameId === news?.gameId && item.id !== news?.id).slice(0, 3);
  });

  constructor() {
    const seo = inject(SeoService);
    const i18n = inject(I18nService);
    effect(() => {
      const news = this.news();
      if (!news) return;
      const path = i18n.path(`/news/${news.id}`);
      seo.update({
        title: news.name,
        description: news.shortDescription,
        image: news.vignetteSource,
        type: 'article',
        structuredData: [
          article(news, path, i18n.lang()),
          breadcrumb([
            { name: i18n.t('nav.home'), path: i18n.path('/') },
            { name: i18n.t('nav.news'), path: i18n.path('/news') },
            { name: news.name, path },
          ]),
        ],
      });
    });
  }
}
