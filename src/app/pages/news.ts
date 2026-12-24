import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Router } from '@angular/router';

import { ContentService } from '../core/content.service';
import { I18nService } from '../core/i18n.service';
import { SeoService } from '../core/seo.service';
import { breadcrumb } from '../core/structured-data';
import { collectTags } from '../core/story';
import { TranslatePipe } from '../core/translate.pipe';
import { Icon } from '../shared/icon';
import { NewsCard } from '../shared/news-card';

@Component({
  selector: 'app-news',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NewsCard, Icon, TranslatePipe],
  template: `
    <header class="page-hero">
      <div class="container">
        <p class="eyebrow">{{ 'news.eyebrow' | t }}</p>
        <h1>{{ 'news.title' | t }}</h1>
        <p class="lead">{{ 'news.lead' | t }}</p>
      </div>
    </header>

    <section class="section section--tight container">
      <div class="filters" role="group" [attr.aria-label]="'news.filter' | t">
        <app-icon name="tag" class="filters__icon" />
        <button type="button" class="filter" [class.active]="!activeTag()" (click)="selectTag(null)">
          {{ 'common.all' | t }}
        </button>
        @for (item of tags(); track item) {
          <button
            type="button"
            class="filter"
            [class.active]="activeTag() === item"
            [attr.aria-pressed]="activeTag() === item"
            (click)="selectTag(item)"
          >
            #{{ item }}
          </button>
        }
      </div>

      @if (filteredNews(); as list) {
        @if (list.length) {
          <app-news-card [news]="list[0]" [horizontal]="true" [showTags]="true" (tagSelected)="selectTag($event)" class="featured" />
          <div class="grid grid--3">
            @for (item of list.slice(1); track item.id) {
              <app-news-card [news]="item" [showTags]="true" (tagSelected)="selectTag($event)" class="reveal" />
            }
          </div>
        } @else {
          <p class="empty">{{ 'news.empty' | t }}</p>
        }
      } @else {
        <div class="grid grid--3">
          @for (i of [1, 2, 3]; track i) {
            <div class="skeleton skeleton--card"></div>
          }
        </div>
      }
    </section>
  `,
  styles: `
    .featured {
      margin-bottom: 1.75rem;
    }
    .empty {
      padding: 3rem 0;
      color: var(--ink-soft);
      text-align: center;
    }
  `,
})
export class NewsList {
  private readonly content = inject(ContentService);
  private readonly router = inject(Router);

  /** `?tag=` query parameter. */
  readonly tag = input<string | undefined>();

  protected readonly tags = computed(() => collectTags(this.content.news() ?? []));
  protected readonly activeTag = computed(() => {
    const tag = this.tag();
    return tag && this.tags().includes(tag) ? tag : null;
  });
  protected readonly filteredNews = computed(() => {
    const news = this.content.news();
    const tag = this.activeTag();
    return news && tag ? news.filter((item) => item.tags.includes(tag)) : news;
  });

  constructor() {
    const seo = inject(SeoService);
    const i18n = inject(I18nService);
    effect(() =>
      seo.update({
        title: i18n.t('news.title'),
        description: i18n.t('news.lead'),
        structuredData: [
          breadcrumb([
            { name: i18n.t('nav.home'), path: i18n.path('/') },
            { name: i18n.t('nav.news'), path: i18n.path('/news') },
          ]),
        ],
      }),
    );
  }

  protected selectTag(tag: string | null): void {
    this.router.navigate([], { queryParams: { tag }, replaceUrl: true });
  }
}
