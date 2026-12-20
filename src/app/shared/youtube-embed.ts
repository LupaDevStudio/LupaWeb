import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { TranslatePipe } from '../core/translate.pipe';
import { Icon } from './icon';

/**
 * Privacy-friendly YouTube embed: only a thumbnail is shown until the
 * visitor clicks, then the player is loaded from youtube-nocookie.com.
 */
@Component({
  selector: 'app-youtube-embed',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, TranslatePipe],
  template: `
    @if (playing()) {
      <iframe
        [src]="embedUrl()"
        [title]="title()"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>
    } @else {
      <button type="button" class="poster" (click)="playing.set(true)" [attr.aria-label]="'game.playTrailer' | t">
        <img [src]="thumbnail()" alt="" loading="lazy" decoding="async" />
        <span class="play"><app-icon name="play" /></span>
      </button>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      aspect-ratio: 16 / 9;
      overflow: hidden;
      border-radius: var(--radius-lg);
      background: var(--contrast-bg);
      box-shadow: var(--shadow-md);
    }
    iframe,
    .poster {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      border: 0;
    }
    .poster {
      padding: 0;
      background: none;
      cursor: pointer;
    }
    .poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.85;
      transition: opacity 0.3s var(--ease);
    }
    .poster:hover img {
      opacity: 1;
    }
    .play {
      position: absolute;
      top: 50%;
      left: 50%;
      display: grid;
      width: 4.5rem;
      height: 4.5rem;
      place-items: center;
      border-radius: 50%;
      background: var(--pink);
      color: #fff;
      font-size: 1.8rem;
      box-shadow: 0 0 0 0.6rem rgb(229 19 100 / 0.3);
      transform: translate(-50%, -50%);
      transition: transform 0.25s var(--ease);
    }
    .play app-icon {
      margin-left: 0.2rem;
    }
    .poster:hover .play {
      transform: translate(-50%, -50%) scale(1.08);
    }
  `,
})
export class YoutubeEmbed {
  private readonly sanitizer = inject(DomSanitizer);

  readonly videoId = input.required<string>();
  readonly title = input('YouTube');

  protected readonly playing = signal(false);
  protected readonly thumbnail = computed(() => `https://i.ytimg.com/vi/${this.videoId()}/hqdefault.jpg`);
  protected readonly embedUrl = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${encodeURIComponent(this.videoId())}?autoplay=1&rel=0`,
    ),
  );
}
