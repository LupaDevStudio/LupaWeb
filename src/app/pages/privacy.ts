import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ContentService } from '../core/content.service';
import { I18nService } from '../core/i18n.service';
import { CONTACT_EMAIL } from '../core/links';
import { LocalizePipe } from '../core/localize.pipe';
import { SeoService } from '../core/seo.service';
import { breadcrumb } from '../core/structured-data';
import { TranslatePipe } from '../core/translate.pipe';
import { Icon } from '../shared/icon';
import { NotFound } from './not-found';

/** Privacy policy of a game, defined in `assets/content/privacy-content-<lang>.json`. */
@Component({
  selector: 'app-privacy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, NotFound, LocalizePipe, TranslatePipe],
  template: `
    @if (game() && policy(); as policy) {
      <header class="page-hero">
        <div class="container container--narrow">
          <nav class="breadcrumb" [attr.aria-label]="'common.breadcrumb' | t">
            <a [routerLink]="'/applications' | localize">{{ 'nav.games' | t }}</a>
            <app-icon name="chevron-right" />
            <a [routerLink]="['/applications', game()!.id] | localize">{{ game()!.name }}</a>
            <app-icon name="chevron-right" />
            <span aria-current="page">{{ 'privacy.title' | t }}</span>
          </nav>
          <h1>{{ 'privacy.title' | t }}</h1>
          <p class="lead">{{ game()!.name }}</p>
          @if (policy.lastUpdated) {
            <p class="updated">
              <app-icon name="calendar" />
              {{ 'privacy.lastUpdated' | t: { date: policy.lastUpdated } }}
            </p>
          }
        </div>
      </header>

      <div class="container container--narrow body">
        @if (policy.introduction?.length) {
          <section class="panel prose">
            @for (paragraph of policy.introduction; track $index) {
              <p [innerHTML]="paragraph"></p>
            }
          </section>
        }

        @for (section of policy.sections; track $index) {
          <section class="panel">
            <h2>{{ section.title }}</h2>
            <div class="prose">
              @for (paragraph of section.paragraphs; track $index) {
                <p [innerHTML]="paragraph"></p>
              }
              @if (section.list?.length) {
                <ul>
                  @for (item of section.list; track $index) {
                    <li [innerHTML]="item"></li>
                  }
                </ul>
              }
            </div>
          </section>
        }

        <section class="panel">
          <h2>{{ 'footer.contact' | t }}</h2>
          <p class="prose">
            {{ 'privacy.contact' | t }}
            <a [href]="'mailto:' + email">{{ email }}</a>
          </p>
        </section>

        <a class="btn btn--ghost back" [routerLink]="['/applications', game()!.id] | localize">
          <app-icon name="arrow-left" />
          {{ 'privacy.back' | t: { game: game()!.name } }}
        </a>
      </div>
    } @else if (loading()) {
      <div class="container section"><div class="skeleton skeleton--hero"></div></div>
    } @else {
      <app-not-found />
    }
  `,
  styles: `
    .breadcrumb {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem;
      color: var(--ink-soft);
      font-size: 0.9rem;
      font-weight: 600;
    }
    .breadcrumb a {
      color: var(--blue-text);
      text-decoration: none;
    }
    .breadcrumb a:hover {
      text-decoration: underline;
    }
    .updated {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      margin: 1rem 0 0;
      color: var(--ink-soft);
      font-size: 0.9rem;
      font-weight: 600;
    }
    .body {
      display: grid;
      gap: 1.5rem;
      padding-bottom: clamp(3rem, 6vw, 5rem);
    }
    .panel {
      padding: 1.75rem 2rem;
      border-radius: var(--radius-lg);
      background: var(--surface);
      box-shadow: var(--shadow-sm);
    }
    .panel > :last-child,
    .prose > :last-child {
      margin-bottom: 0;
    }
    h2 {
      margin: 0 0 1rem;
      font-size: 1.4rem;
    }
    .back {
      justify-self: start;
    }
  `,
})
export class Privacy {
  private readonly content = inject(ContentService);

  /** Route parameter. */
  readonly id = input.required<string>();

  protected readonly email = CONTACT_EMAIL;
  protected readonly loading = computed(() => this.content.games() === undefined);
  protected readonly game = computed(() => this.content.gamesById().get(this.id()));
  protected readonly policy = computed(() => this.content.privacyPolicy(this.id()));

  constructor() {
    const seo = inject(SeoService);
    const i18n = inject(I18nService);
    effect(() => {
      const game = this.game();
      if (!game || !this.policy()) return;
      const gamePath = i18n.path(`/applications/${game.id}`);
      seo.update({
        title: `${i18n.t('privacy.title')} – ${game.name}`,
        description: i18n.t('privacy.description', { game: game.name }),
        image: game.bannerSource,
        structuredData: [
          breadcrumb([
            { name: i18n.t('nav.home'), path: i18n.path('/') },
            { name: i18n.t('nav.games'), path: i18n.path('/applications') },
            { name: game.name, path: gamePath },
            { name: i18n.t('privacy.title'), path: `${gamePath}/privacy` },
          ]),
        ],
      });
    });
  }
}
