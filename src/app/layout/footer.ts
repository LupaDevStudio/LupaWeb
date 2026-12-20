import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ContentService } from '../core/content.service';
import { CONTACT_EMAIL, SOCIAL_LINKS, SPONSOR_URL, STORE_LINKS } from '../core/links';
import { TranslatePipe } from '../core/translate.pipe';
import { LocalizePipe } from '../core/localize.pipe';
import { Icon } from '../shared/icon';

/** Site footer: studio presentation, navigation, games and social links. */
@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe, RouterLink, Icon, TranslatePipe],
  template: `
    <div class="container grid">
      <div class="about">
        <a [routerLink]="'/' | localize" class="brand">
          <img src="assets/lupa_logo_white.png" alt="" width="40" height="40" loading="lazy" />
          LupaDevStudio
        </a>
        <p>{{ 'footer.tagline' | t }}</p>
        <div class="socials">
          @for (link of socialLinks; track link.url) {
            <a [href]="link.url" target="_blank" rel="noopener" [attr.aria-label]="link.label" [title]="link.label">
              <app-icon [name]="link.icon" />
            </a>
          }
        </div>
      </div>

      <div>
        <h2>{{ 'footer.explore' | t }}</h2>
        <ul>
          <li><a [routerLink]="'/' | localize">{{ 'nav.home' | t }}</a></li>
          <li><a [routerLink]="'/applications' | localize">{{ 'nav.games' | t }}</a></li>
          <li><a [routerLink]="'/news' | localize">{{ 'nav.news' | t }}</a></li>
          <li><a [routerLink]="'/legal' | localize">{{ 'legal.title' | t }}</a></li>
        </ul>
      </div>

      <div>
        <h2>{{ 'nav.games' | t }}</h2>
        <ul>
          @for (game of content.games() ?? []; track game.id) {
            <li><a [routerLink]="['/applications', game.id] | localize">{{ game.name }}</a></li>
          }
        </ul>
      </div>

      <div>
        <h2>{{ 'footer.contact' | t }}</h2>
        <ul>
          <li>
            <a [href]="'mailto:' + email"><app-icon name="mail" /> {{ 'footer.contactUs' | t }}</a>
          </li>
          <li>
            <a [href]="sponsorUrl" target="_blank" rel="noopener"><app-icon name="heart" /> {{ 'footer.supportUs' | t }}</a>
          </li>
          @for (store of storeLinks; track store.url) {
            <li>
              <a [href]="store.url" target="_blank" rel="noopener"><app-icon [name]="store.icon" /> {{ store.label }}</a>
            </li>
          }
        </ul>
      </div>
    </div>

    <div class="container bottom">
      <p>© {{ year }} LupaDevStudio · {{ 'footer.madeWith' | t }}</p>
      <a [routerLink]="'/legal' | localize">{{ 'legal.title' | t }}</a>
    </div>
  `,
  styles: `
    :host {
      display: block;
      margin-top: auto;
      padding-top: 4rem;
      background: var(--footer-bg);
      background-image: radial-gradient(circle at 85% 0%, rgb(229 19 100 / 0.25), transparent 40%);
      color: rgb(255 255 255 / 0.78);
    }
    .grid {
      display: grid;
      grid-template-columns: 1.6fr repeat(3, 1fr);
      gap: 2.5rem;
      padding-bottom: 3rem;
    }
    @media (max-width: 900px) {
      .grid {
        grid-template-columns: 1fr 1fr;
      }
      .about {
        grid-column: 1 / -1;
      }
    }
    @media (max-width: 520px) {
      .grid {
        grid-template-columns: 1fr;
      }
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.7rem;
      color: #fff;
      font-family: var(--font-display);
      font-size: 1.4rem;
      font-weight: 700;
      text-decoration: none;
    }
    .about p {
      max-width: 26rem;
      margin: 1rem 0 1.5rem;
    }
    .socials {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }
    .socials a {
      display: grid;
      width: 2.6rem;
      height: 2.6rem;
      place-items: center;
      border-radius: 50%;
      background: rgb(255 255 255 / 0.1);
      color: #fff;
      font-size: 1.15rem;
      transition:
        background-color 0.2s var(--ease),
        transform 0.2s var(--ease);
    }
    .socials a:hover {
      background: var(--pink);
      transform: translateY(-3px);
    }
    h2 {
      margin: 0 0 1rem;
      color: #fff;
      font-size: 1rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    ul {
      display: grid;
      gap: 0.6rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    ul a {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: inherit;
      text-decoration: none;
      transition: color 0.2s var(--ease);
    }
    ul a:hover {
      color: #fff;
    }
    .bottom {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 1rem;
      padding-top: 1.5rem;
      padding-bottom: 1.5rem;
      border-top: 1px solid rgb(255 255 255 / 0.12);
      font-size: 0.9rem;
    }
    .bottom p {
      margin: 0;
    }
    .bottom a {
      color: inherit;
    }
  `,
})
export class Footer {
  protected readonly content = inject(ContentService);
  protected readonly socialLinks = SOCIAL_LINKS;
  protected readonly storeLinks = STORE_LINKS;
  protected readonly email = CONTACT_EMAIL;
  protected readonly sponsorUrl = SPONSOR_URL;
  protected readonly year = new Date().getFullYear();
}
