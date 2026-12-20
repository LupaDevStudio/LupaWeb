import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LocalizePipe } from '../core/localize.pipe';
import { News } from '../core/models';
import { Icon } from './icon';

/** Card presenting a news article. Tags are clickable when `tagSelected` is listened to. */
@Component({
  selector: 'app-news-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe, RouterLink, Icon],
  template: `
    <article class="card" [class.card--horizontal]="horizontal()">
      <a class="card__media" [routerLink]="['/news', news().id] | localize" tabindex="-1" aria-hidden="true">
        <img [src]="news().vignetteSource" alt="" loading="lazy" decoding="async" width="1024" height="768" />
      </a>
      <div class="card__body">
        <p class="card__date">
          <app-icon name="calendar" />
          {{ news().date }}
        </p>
        <h3 class="card__title">
          <a [routerLink]="['/news', news().id] | localize">{{ news().name }}</a>
        </h3>
        <p class="card__text">{{ news().shortDescription }}</p>
        @if (showTags()) {
          <div class="chips">
            @for (tag of news().tags; track tag) {
              <button type="button" class="chip chip--button" (click)="tagSelected.emit(tag)">#{{ tag }}</button>
            }
          </div>
        }
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
    }
    .card {
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
      border-radius: var(--radius-lg);
      background: var(--surface);
      box-shadow: var(--shadow-sm);
      transition:
        transform 0.25s var(--ease),
        box-shadow 0.25s var(--ease);
    }
    .card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
    }
    .card__media {
      display: block;
      aspect-ratio: 4 / 3;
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
      padding: 1.1rem 1.25rem 1.3rem;
    }
    .card__date {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      margin: 0;
      color: var(--blue-text);
      font-size: 0.85rem;
      font-weight: 600;
    }
    .card__title {
      margin: 0;
      font-size: 1.2rem;
      line-height: 1.3;
    }
    .card__title a {
      color: inherit;
      text-decoration: none;
    }
    /* Make the whole card clickable through the title link. */
    .card__title a::after {
      content: '';
      position: absolute;
      inset: 0;
    }
    .card__title a:focus-visible {
      outline: none;
    }
    .card:has(.card__title a:focus-visible) {
      outline: 3px solid var(--pink);
      outline-offset: 3px;
    }
    .card__text {
      flex: 1;
      margin: 0;
      color: var(--ink-soft);
    }
    .chips {
      position: relative;
      z-index: 1;
      margin-top: 0.4rem;
    }
    @media (min-width: 720px) {
      .card--horizontal {
        flex-direction: row;
      }
      .card--horizontal .card__media {
        width: 42%;
        flex-shrink: 0;
        aspect-ratio: auto;
      }
      .card--horizontal .card__body {
        padding: 1.5rem 1.75rem;
      }
      .card--horizontal .card__title {
        font-size: 1.5rem;
      }
    }
  `,
})
export class NewsCard {
  readonly news = input.required<News>();
  readonly showTags = input(false);
  readonly horizontal = input(false);
  readonly tagSelected = output<string>();
}
