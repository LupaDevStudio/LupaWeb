import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';

import { SUPPORTED_LANGS, stripLang, withLang } from './i18n.service';

const SITE_NAME = 'LupaDevStudio';
const SITE_URL = 'https://lupadevstudio.com';

/** Keeps the title, description, canonical URL and language alternates in sync with the page. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  update(pageTitle: string | undefined, description?: string): void {
    const fullTitle = pageTitle ? `${pageTitle} · ${SITE_NAME}` : SITE_NAME;
    this.title.setTitle(fullTitle);
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    if (description) {
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:description', content: description });
    }

    const path = this.router.url.split(/[?#]/)[0] ?? '/';
    const canonical = `${SITE_URL}${path === '/' ? '' : path}`;
    this.meta.updateTag({ property: 'og:url', content: canonical });
    this.setLink('canonical', canonical);

    const neutralPath = stripLang(path);
    for (const lang of SUPPORTED_LANGS) {
      const url = withLang(neutralPath, lang);
      this.setLink('alternate', `${SITE_URL}${url === '/' ? '' : url}`, lang);
    }
    this.setLink('alternate', `${SITE_URL}${neutralPath === '/' ? '' : neutralPath}`, 'x-default');
  }

  private setLink(rel: string, href: string, hreflang?: string): void {
    const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;
    let link = this.document.head.querySelector<HTMLLinkElement>(selector);
    if (!link) {
      link = this.document.createElement('link');
      link.rel = rel;
      if (hreflang) link.hreflang = hreflang;
      this.document.head.appendChild(link);
    }
    link.href = href;
  }
}
