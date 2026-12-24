import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';

import { ContentService } from '../core/content.service';
import { I18nService } from '../core/i18n.service';
import { CONTACT_EMAIL } from '../core/links';
import { SeoService } from '../core/seo.service';
import { TranslatePipe } from '../core/translate.pipe';

@Component({
  selector: 'app-legal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: `
    <header class="page-hero">
      <div class="container container--narrow">
        <p class="eyebrow">LupaDevStudio</p>
        <h1>{{ 'legal.title' | t }}</h1>
      </div>
    </header>

    @if (content.legal(); as legal) {
      <div class="container container--narrow legal">
        <section class="panel">
          <h2>{{ 'legal.websiteContent' | t }}</h2>
          <div class="prose">
            <p>{{ legal.ProtectedContentIntro }}</p>
            <ul>
              @for (item of legal.ProtectContentList; track item) {
                <li>{{ item }}</li>
              }
            </ul>
            <p>{{ legal.ProtectContentExp }}</p>
            <p>{{ legal.ProtectContentOthers }}</p>
          </div>
        </section>
        <section class="panel">
          <h2>{{ 'legal.licenses' | t }}</h2>
          <div class="prose">
            <p>{{ legal.Licenses }}</p>
          </div>
        </section>
        <section class="panel">
          <h2>{{ 'footer.contact' | t }}</h2>
          <div class="prose">
            <p>
              {{ 'legal.contact' | t }}
              <a [href]="'mailto:' + email">{{ email }}</a>
            </p>
          </div>
        </section>
      </div>
    }
  `,
  styles: `
    .legal {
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
    h2 {
      margin: 0 0 1rem;
      font-size: 1.4rem;
    }
  `,
})
export class Legal {
  protected readonly content = inject(ContentService);
  protected readonly email = CONTACT_EMAIL;

  constructor() {
    const seo = inject(SeoService);
    const i18n = inject(I18nService);
    effect(() => seo.update({ title: i18n.t('legal.title'), description: i18n.t('legal.description') }));
  }
}
