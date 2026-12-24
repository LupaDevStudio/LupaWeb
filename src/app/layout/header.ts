import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

import { I18nService } from '../core/i18n.service';
import { ThemeService } from '../core/theme.service';
import { TranslatePipe } from '../core/translate.pipe';
import { LocalizePipe } from '../core/localize.pipe';
import { Icon } from '../shared/icon';

/** Sticky site header with navigation and language switch. */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalizePipe, RouterLink, RouterLinkActive, Icon, TranslatePipe],
  host: {
    '(window:scroll)': 'onScroll()',
    '[class.scrolled]': 'scrolled()',
  },
  template: `
    <div class="container bar">
      <a [routerLink]="'/' | localize" class="brand" (click)="menuOpen.set(false)">
        <img src="assets/lupa_logo.png" alt="" width="44" height="44" />
        <span>Lupa<span class="brand__accent">Dev</span>Studio</span>
      </a>

      <nav class="nav" [class.nav--open]="menuOpen()" [attr.aria-label]="'nav.main' | t" id="main-nav">
        @for (item of navItems; track item.path) {
          <a
            [routerLink]="item.path | localize"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: item.path === '/' }"
            ariaCurrentWhenActive="page"
            >{{ item.label | t }}</a
          >
        }
      </nav>

      <div class="actions">
        <nav class="lang" [attr.aria-label]="'nav.language' | t">
          @for (lang of i18n.supported; track lang) {
            <a
              [routerLink]="i18n.alternatePath(lang)"
              [class.active]="i18n.lang() === lang"
              [attr.aria-current]="i18n.lang() === lang ? 'true' : null"
              [attr.hreflang]="lang"
              [attr.lang]="lang"
              (click)="i18n.remember(lang)"
            >
              {{ lang.toUpperCase() }}
            </a>
          }
        </nav>
        <button
          type="button"
          class="round"
          (click)="theme.toggle()"
          [attr.aria-label]="(theme.theme() === 'dark' ? 'nav.lightTheme' : 'nav.darkTheme') | t"
          [title]="(theme.theme() === 'dark' ? 'nav.lightTheme' : 'nav.darkTheme') | t"
        >
          <app-icon [name]="theme.theme() === 'dark' ? 'sun' : 'moon'" />
        </button>
        <button
          type="button"
          class="round burger"
          aria-controls="main-nav"
          [attr.aria-expanded]="menuOpen()"
          [attr.aria-label]="'nav.menu' | t"
          (click)="menuOpen.update((open) => !open)"
        >
          <app-icon [name]="menuOpen() ? 'close' : 'menu'" />
        </button>
      </div>
    </div>
  `,
  styles: `
    :host {
      position: sticky;
      top: 0;
      z-index: 50;
      display: block;
      background: var(--header-bg);
      backdrop-filter: saturate(1.6) blur(14px);
      border-bottom: 1px solid transparent;
      transition:
        border-color 0.2s var(--ease),
        box-shadow 0.2s var(--ease);
    }
    :host(.scrolled) {
      border-bottom-color: var(--line);
      box-shadow: 0 6px 24px rgb(32 81 140 / 0.06);
    }
    .bar {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      height: var(--header-height);
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.7rem;
      color: var(--heading);
      font-family: var(--font-display);
      font-size: 1.35rem;
      font-weight: 700;
      text-decoration: none;
    }
    .brand img {
      width: 44px;
      height: 44px;
      transition: transform 0.5s var(--ease);
    }
    .brand:hover img {
      transform: rotate(-20deg);
    }
    .brand__accent {
      color: var(--pink-text);
    }
    .nav {
      display: flex;
      gap: 0.25rem;
      margin-left: auto;
    }
    .nav a {
      position: relative;
      padding: 0.55rem 0.95rem;
      border-radius: 999px;
      color: var(--ink);
      font-weight: 600;
      text-decoration: none;
      transition:
        background-color 0.2s var(--ease),
        color 0.2s var(--ease);
    }
    .nav a:hover {
      background: var(--blue-50);
      color: var(--heading);
    }
    .nav a.active {
      background: var(--pink-50);
      color: var(--pink-text);
    }
    .actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .lang {
      display: inline-flex;
      padding: 0.2rem;
      border-radius: 999px;
      background: var(--blue-50);
    }
    .lang a {
      padding: 0.35rem 0.7rem;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--blue-700);
      font: inherit;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-decoration: none;
      cursor: pointer;
    }
    .lang a.active {
      background: var(--blue);
      color: #fff;
    }
    .round {
      display: grid;
      width: 2.6rem;
      height: 2.6rem;
      place-items: center;
      border: 0;
      border-radius: 50%;
      background: var(--blue-50);
      color: var(--heading);
      font-size: 1.35rem;
      cursor: pointer;
      transition: background-color 0.2s var(--ease);
    }
    .round:hover {
      background: var(--blue-100);
    }
    .burger {
      display: none;
    }
    @media (max-width: 760px) {
      .burger {
        display: grid;
      }
      .actions {
        margin-left: auto;
      }
      .nav {
        position: absolute;
        top: var(--header-height);
        right: 0;
        left: 0;
        flex-direction: column;
        gap: 0.25rem;
        padding: 0.75rem 1.25rem 1.25rem;
        background: var(--surface);
        border-bottom: 1px solid var(--line);
        box-shadow: var(--shadow-md);
        opacity: 0;
        pointer-events: none;
        transform: translateY(-8px);
        transition:
          opacity 0.2s var(--ease),
          transform 0.2s var(--ease);
      }
      .nav--open {
        opacity: 1;
        pointer-events: auto;
        transform: none;
      }
      .nav a {
        padding: 0.8rem 1rem;
        border-radius: var(--radius-md);
      }
    }
  `,
})
export class Header {
  protected readonly i18n = inject(I18nService);
  protected readonly theme = inject(ThemeService);
  protected readonly menuOpen = signal(false);
  protected readonly scrolled = signal(false);

  protected readonly navItems = [
    { path: '/', label: 'nav.home' },
    { path: '/applications', label: 'nav.games' },
    { path: '/news', label: 'nav.news' },
  ];

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }

  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}
