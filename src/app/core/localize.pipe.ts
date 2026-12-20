import { Pipe, PipeTransform, inject } from '@angular/core';

import { I18nService } from './i18n.service';

/**
 * Prefix an internal link with the current language:
 * `[routerLink]="'/news' | localize"` or `[routerLink]="['/news', id] | localize"`.
 */
@Pipe({ name: 'localize', pure: false })
export class LocalizePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(link: string): string;
  transform(link: readonly string[]): string[];
  transform(link: string | readonly string[]): string | string[] {
    if (typeof link === 'string') return this.i18n.path(link);
    const [first, ...rest] = link;
    return [this.i18n.path(first ?? '/'), ...rest];
  }
}
