import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';

import { I18nService, SUPPORTED_LANGS, stripLang, withLang } from './i18n.service';
import { SITE_NAME, absoluteUrl } from './structured-data';

/** What a page tells search engines and social networks about itself. */
export interface PageSeo {
  /** Page title, without the site name. */
  title?: string;
  description?: string;
  /** Image shared on social networks, as a site path or an absolute URL. */
  image?: string;
  type?: 'website' | 'article';
  /** Ask search engines not to index the page (e.g. "not found" pages). */
  noindex?: boolean;
  /** Schema.org structured data (JSON-LD). */
  structuredData?: object[];
}

const DEFAULT_IMAGE = '/assets/banner.png';
const JSON_LD_ID = 'structured-data';
const OG_LOCALES = { en: 'en_US', fr: 'fr_FR' } as const;

/** Keeps the head of the document (title, meta, links, structured data) in sync with the page. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);

  update(page: PageSeo): void {
    const fullTitle = page.title ? `${page.title} · ${SITE_NAME}` : SITE_NAME;
    const path = this.router.url.split(/[?#]/)[0] || '/';
    const url = absoluteUrl(path);
    const lang = this.i18n.lang();

    this.title.setTitle(fullTitle);
    this.setMeta('name', 'description', page.description);
    this.setMeta('name', 'robots', page.noindex ? 'noindex' : undefined);

    // Open Graph and Twitter cards
    this.setMeta('property', 'og:title', fullTitle);
    this.setMeta('property', 'og:description', page.description);
    this.setMeta('property', 'og:type', page.type ?? 'website');
    this.setMeta('property', 'og:url', url);
    this.setMeta('property', 'og:image', absoluteUrl(page.image ?? DEFAULT_IMAGE));
    this.setMeta('property', 'og:locale', OG_LOCALES[lang]);
    this.setMeta('name', 'twitter:card', 'summary_large_image');

    // Canonical URL and language versions, only for indexable pages.
    const neutralPath = stripLang(path);
    this.setLink('canonical', page.noindex ? undefined : url);
    for (const other of SUPPORTED_LANGS) {
      this.setLink('alternate', page.noindex ? undefined : absoluteUrl(withLang(neutralPath, other)), other);
    }
    this.setLink('alternate', page.noindex ? undefined : absoluteUrl(neutralPath), 'x-default');

    this.setStructuredData(page.noindex ? undefined : page.structuredData);
  }

  private setMeta(attribute: 'name' | 'property', key: string, content: string | undefined): void {
    const selector = `${attribute}="${key}"`;
    if (content) {
      this.meta.updateTag({ [attribute]: key, content }, selector);
    } else {
      this.meta.removeTag(selector);
    }
  }

  private setLink(rel: string, href: string | undefined, hreflang?: string): void {
    const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;
    let link = this.document.head.querySelector<HTMLLinkElement>(selector);
    if (!href) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.rel = rel;
      if (hreflang) link.hreflang = hreflang;
      this.document.head.appendChild(link);
    }
    link.href = href;
  }

  private setStructuredData(data: object[] | undefined): void {
    let script = this.document.getElementById(JSON_LD_ID);
    if (!data?.length) {
      script?.remove();
      return;
    }
    if (!script) {
      script = this.document.createElement('script');
      script.id = JSON_LD_ID;
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    const graph = data.length === 1 ? data[0] : { '@context': 'https://schema.org', '@graph': data };
    // Escape "<" so that the JSON can never close the script element.
    script.textContent = JSON.stringify(graph).replace(/</g, '\\u003c');
  }
}
