import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';

import { ContentService } from '../core/content.service';
import { I18nService } from '../core/i18n.service';
import { SeoService } from '../core/seo.service';
import { breadcrumb } from '../core/structured-data';
import { TranslatePipe } from '../core/translate.pipe';
import { GameCard } from '../shared/game-card';

@Component({
  selector: 'app-games',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GameCard, TranslatePipe],
  template: `
    <header class="page-hero">
      <div class="container">
        <p class="eyebrow">{{ 'games.eyebrow' | t }}</p>
        <h1>{{ 'games.title' | t }}</h1>
        <p class="lead">{{ 'games.lead' | t }}</p>
      </div>
    </header>

    <section class="section section--tight container">
      <div class="filters" role="group" [attr.aria-label]="'games.filter' | t">
        <button type="button" class="filter" [class.active]="!platform()" (click)="platform.set(null)">
          {{ 'common.all' | t }} <span>{{ games().length }}</span>
        </button>
        @for (item of platforms(); track item.name) {
          <button
            type="button"
            class="filter"
            [class.active]="platform() === item.name"
            [attr.aria-pressed]="platform() === item.name"
            (click)="platform.set(item.name)"
          >
            {{ item.name }} <span>{{ item.count }}</span>
          </button>
        }
      </div>

      <div class="grid grid--3">
        @for (game of filteredGames(); track game.id) {
          <app-game-card [game]="game" class="reveal" />
        } @empty {
          @for (i of [1, 2, 3]; track i) {
            <div class="skeleton skeleton--card"></div>
          }
        }
      </div>
    </section>
  `,
})
export class Games {
  private readonly content = inject(ContentService);

  protected readonly platform = signal<string | null>(null);
  protected readonly games = computed(() => this.content.games() ?? []);

  protected readonly platforms = computed(() => {
    const counts = new Map<string, number>();
    for (const game of this.games()) {
      for (const platform of game.platforms) {
        counts.set(platform, (counts.get(platform) ?? 0) + 1);
      }
    }
    return [...counts].map(([name, count]) => ({ name, count }));
  });

  protected readonly filteredGames = computed(() => {
    const platform = this.platform();
    return platform ? this.games().filter((game) => game.platforms.includes(platform)) : this.games();
  });

  constructor() {
    const seo = inject(SeoService);
    const i18n = inject(I18nService);
    effect(() =>
      seo.update({
        title: i18n.t('games.title'),
        description: i18n.t('games.lead'),
        structuredData: [
          breadcrumb([
            { name: i18n.t('nav.home'), path: i18n.path('/') },
            { name: i18n.t('nav.games'), path: i18n.path('/applications') },
          ]),
        ],
      }),
    );
  }
}
