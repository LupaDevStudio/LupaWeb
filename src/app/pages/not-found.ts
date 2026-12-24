import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '../core/i18n.service';
import { SeoService } from '../core/seo.service';
import { TranslatePipe } from '../core/translate.pipe';
import { LocalizePipe } from '../core/localize.pipe';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe, RouterLink, Icon, TranslatePipe],
  template: `
    <section class="container not-found">
      <img src="assets/lupa_logo.png" alt="" width="160" height="160" />
      <p class="code">404</p>
      <h1>{{ 'notFound.title' | t }}</h1>
      <p class="lead">{{ 'notFound.text' | t }}</p>
      <div class="actions">
        <a [routerLink]="'/' | localize" class="btn btn--primary">{{ 'notFound.home' | t }}</a>
        <a [routerLink]="'/applications' | localize" class="btn btn--ghost">
          {{ 'nav.games' | t }}
          <app-icon name="arrow-right" />
        </a>
      </div>
    </section>
  `,
  styles: `
    .not-found {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-top: clamp(3rem, 8vw, 6rem);
      padding-bottom: clamp(3rem, 8vw, 6rem);
      text-align: center;
    }
    img {
      animation: spin 8s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    .code {
      margin: 1rem 0 0;
      color: var(--pink-text);
      font-family: var(--font-display);
      font-size: 4rem;
      font-weight: 700;
      line-height: 1;
    }
    h1 {
      margin: 0.5rem 0;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.75rem;
      margin-top: 1.5rem;
    }
  `,
})
export class NotFound {
  constructor() {
    const seo = inject(SeoService);
    const i18n = inject(I18nService);
    // Unknown pages must not be indexed.
    effect(() => seo.update({ title: i18n.t('notFound.title'), noindex: true }));
  }
}
