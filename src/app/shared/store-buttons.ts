import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { Game } from '../core/models';
import { TranslatePipe } from '../core/translate.pipe';
import { Icon } from './icon';
import { IconName } from './icons';

interface StoreButton {
  store: string;
  url: string;
  icon: IconName;
}

/** Download buttons of a game (Google Play, App Store, itch.io). */
@Component({
  selector: 'app-store-buttons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, TranslatePipe],
  template: `
    @for (button of buttons(); track button.store) {
      <a class="store" [href]="button.url" target="_blank" rel="noopener">
        <app-icon [name]="button.icon" class="store__icon" />
        <span class="store__text">
          <small>{{ 'store.availableOn' | t }}</small>
          <strong>{{ button.store }}</strong>
        </span>
      </a>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .store {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.6rem 1.15rem 0.6rem 0.95rem;
      border-radius: var(--radius-md);
      background: var(--contrast-bg);
      color: #fff;
      text-decoration: none;
      transition:
        transform 0.2s var(--ease),
        background-color 0.2s var(--ease);
    }
    .store:hover {
      background: var(--pink);
      transform: translateY(-2px);
    }
    .store__icon {
      font-size: 1.6rem;
    }
    .store__text {
      display: flex;
      flex-direction: column;
      line-height: 1.15;
    }
    small {
      font-size: 0.7rem;
      opacity: 0.8;
    }
    strong {
      font-family: var(--font-display);
      font-size: 1.05rem;
      font-weight: 600;
    }
  `,
})
export class StoreButtons {
  readonly game = input.required<Game>();

  protected readonly buttons = computed<StoreButton[]>(() => {
    const game = this.game();
    const buttons: StoreButton[] = [];
    if (game.GooglePlayLink) buttons.push({ store: 'Google Play', url: game.GooglePlayLink, icon: 'google-play' });
    if (game.AppStoreLink) buttons.push({ store: 'App Store', url: game.AppStoreLink, icon: 'apple' });
    if (game.ItchIoLink) buttons.push({ store: 'itch.io', url: game.ItchIoLink, icon: 'itch-io' });
    return buttons;
  });
}
