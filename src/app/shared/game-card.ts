import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Game } from '../core/models';
import { TranslatePipe } from '../core/translate.pipe';
import { LocalizePipe } from '../core/localize.pipe';
import { Icon } from './icon';

/** Card presenting a game, linking to its page. */
@Component({
  selector: 'app-game-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe, RouterLink, Icon, TranslatePipe],
  template: `
    <a class="card" [routerLink]="['/applications', game().id] | localize">
      <div class="card__media">
        <img [src]="game().bannerSource" [alt]="game().name" loading="lazy" decoding="async" width="1024" height="512" />
      </div>
      <div class="card__body">
        <div class="chips">
          @for (platform of game().platforms; track platform) {
            <span class="chip">{{ platform }}</span>
          }
        </div>
        <h3 class="card__title">{{ game().name }}</h3>
        <p class="card__text">{{ game().introductionSentence }}</p>
        <span class="card__more">
          {{ 'common.discover' | t }}
          <app-icon name="arrow-right" />
        </span>
      </div>
    </a>
  `,
  styles: `
    :host {
      display: block;
    }
    .card {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
      border-radius: var(--radius-lg);
      background: var(--surface);
      box-shadow: var(--shadow-sm);
      color: inherit;
      text-decoration: none;
      transition:
        transform 0.25s var(--ease),
        box-shadow 0.25s var(--ease);
    }
    .card:hover {
      transform: translateY(-6px);
      box-shadow: var(--shadow-lg);
    }
    .card__media {
      aspect-ratio: 2 / 1;
      overflow: hidden;
      background: var(--blue-100);
    }
    .card__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s var(--ease);
    }
    .card:hover .card__media img {
      transform: scale(1.05);
    }
    .card__body {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1.25rem 1.4rem 1.4rem;
    }
    .card__title {
      margin: 0.25rem 0 0;
      font-size: 1.45rem;
    }
    .card__text {
      flex: 1;
      margin: 0;
      color: var(--ink-soft);
    }
    .card__more {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      margin-top: 0.5rem;
      color: var(--pink-text);
      font-weight: 600;
    }
    .card__more app-icon {
      transition: transform 0.2s var(--ease);
    }
    .card:hover .card__more app-icon {
      transform: translateX(4px);
    }
  `,
})
export class GameCard {
  readonly game = input.required<Game>();
}
