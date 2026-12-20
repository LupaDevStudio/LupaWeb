import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { I18nService } from './core/i18n.service';
import { TranslatePipe } from './core/translate.pipe';
import { Footer } from './layout/footer';
import { Header } from './layout/header';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Header, Footer, TranslatePipe],
  template: `
    <a class="skip-link" href="#content">{{ 'nav.skip' | t }}</a>
    <app-header />
    <main id="content" tabindex="-1" [class.loading]="!i18n.ready()">
      <router-outlet />
    </main>
    <app-footer />
  `,
  styles: `
    :host {
      display: flex;
      min-height: 100dvh;
      flex-direction: column;
    }
    main {
      flex: 1;
      outline: none;
      transition: opacity 0.2s var(--ease);
    }
    main.loading {
      opacity: 0;
    }
  `,
})
export class App {
  protected readonly i18n = inject(I18nService);
}
