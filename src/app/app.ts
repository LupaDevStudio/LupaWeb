import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, take } from 'rxjs';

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
    <main id="content" tabindex="-1">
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
    }
  `,
})
export class App {
  constructor() {
    const i18n = inject(I18nService);
    const router = inject(Router);
    // Once the first page is displayed, move to the language of the visitor when it differs.
    const applyPreferredLang = () => {
      const preferred = i18n.preferredLang();
      if (preferred && preferred !== i18n.lang()) {
        i18n.switchTo(preferred);
      }
    };
    afterNextRender(() => {
      if (router.navigated) {
        applyPreferredLang();
      } else {
        router.events
          .pipe(
            filter((event) => event instanceof NavigationEnd),
            take(1),
          )
          .subscribe(applyPreferredLang);
      }
    });
  }
}
