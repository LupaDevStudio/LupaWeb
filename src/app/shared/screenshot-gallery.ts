import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { TranslatePipe } from '../core/translate.pipe';
import { Icon } from './icon';

/** Horizontally scrollable screenshot strip with a full-screen viewer. */
@Component({
  selector: 'app-screenshot-gallery',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, TranslatePipe],
  host: { '(document:keydown)': 'onKey($event)' },
  template: `
    <div class="strip" [class.strip--portrait]="portrait()" #strip>
      @for (image of images(); track image; let i = $index) {
        <button type="button" class="shot" (click)="open(i)" [attr.aria-label]="'game.openScreenshot' | t: { n: i + 1 }">
          <img [src]="image" [alt]="alt() + ' ' + (i + 1)" loading="lazy" decoding="async" />
        </button>
      }
    </div>
    @if (images().length > 1) {
      <div class="controls">
        <button type="button" class="round" (click)="scroll(-1)" [attr.aria-label]="'common.previous' | t">
          <app-icon name="chevron-left" />
        </button>
        <button type="button" class="round" (click)="scroll(1)" [attr.aria-label]="'common.next' | t">
          <app-icon name="chevron-right" />
        </button>
      </div>
    }

    <dialog #viewer class="viewer" (close)="current.set(null)" (click)="onBackdrop($event)">
      @if (current() !== null) {
        <img [src]="images()[current()!]" [alt]="alt() + ' ' + (current()! + 1)" />
        <p class="viewer__count">{{ current()! + 1 }} / {{ images().length }}</p>
        <button type="button" class="round viewer__close" (click)="close()" [attr.aria-label]="'common.close' | t">
          <app-icon name="close" />
        </button>
        <button type="button" class="round viewer__prev" (click)="step(-1)" [attr.aria-label]="'common.previous' | t">
          <app-icon name="chevron-left" />
        </button>
        <button type="button" class="round viewer__next" (click)="step(1)" [attr.aria-label]="'common.next' | t">
          <app-icon name="chevron-right" />
        </button>
      }
    </dialog>
  `,
  styles: `
    :host {
      display: block;
    }
    .strip {
      display: flex;
      gap: 1rem;
      overflow-x: auto;
      padding: 0.25rem 0.25rem 1rem;
      scroll-snap-type: x mandatory;
      scrollbar-width: thin;
      scrollbar-color: var(--blue-200) transparent;
    }
    .shot {
      flex: 0 0 auto;
      padding: 0;
      overflow: hidden;
      border: 0;
      border-radius: var(--radius-md);
      background: var(--blue-100);
      box-shadow: var(--shadow-sm);
      cursor: zoom-in;
      scroll-snap-align: start;
      transition: transform 0.25s var(--ease);
    }
    .shot:hover {
      transform: translateY(-4px);
    }
    .shot img {
      display: block;
      height: 22rem;
      width: auto;
    }
    .strip--portrait .shot img {
      height: 26rem;
    }
    @media (max-width: 600px) {
      .shot img {
        height: 12rem;
      }
      .strip--portrait .shot img {
        height: 20rem;
      }
    }
    .controls {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
    }
    .round {
      display: grid;
      width: 2.75rem;
      height: 2.75rem;
      place-items: center;
      border: 0;
      border-radius: 50%;
      background: var(--surface);
      color: var(--ink);
      font-size: 1.3rem;
      box-shadow: var(--shadow-sm);
      cursor: pointer;
      transition:
        background-color 0.2s var(--ease),
        color 0.2s var(--ease);
    }
    .round:hover {
      background: var(--pink);
      color: #fff;
    }
    .viewer {
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      margin: 0;
      padding: 3.5rem 1rem;
      border: 0;
      background: transparent;
    }
    .viewer::backdrop {
      background: rgb(12 22 36 / 0.92);
    }
    .viewer[open] {
      display: grid;
      place-items: center;
    }
    .viewer img {
      max-width: min(100%, 72rem);
      max-height: calc(100dvh - 7rem);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
    }
    .viewer__count {
      position: fixed;
      bottom: 1rem;
      left: 50%;
      margin: 0;
      color: #fff;
      font-weight: 600;
      transform: translateX(-50%);
    }
    .viewer__close {
      position: fixed;
      top: 1rem;
      right: 1rem;
    }
    .viewer__prev,
    .viewer__next {
      position: fixed;
      top: 50%;
      transform: translateY(-50%);
    }
    .viewer__prev {
      left: 1rem;
    }
    .viewer__next {
      right: 1rem;
    }
  `,
})
export class ScreenshotGallery {
  readonly images = input.required<string[]>();
  readonly orientation = input<'vertical' | 'horizontal' | undefined>('horizontal');
  readonly alt = input('');

  protected readonly portrait = computed(() => this.orientation() === 'vertical');
  protected readonly current = signal<number | null>(null);

  private readonly strip = viewChild.required<ElementRef<HTMLElement>>('strip');
  private readonly viewer = viewChild.required<ElementRef<HTMLDialogElement>>('viewer');

  protected open(index: number): void {
    this.current.set(index);
    this.viewer().nativeElement.showModal();
  }

  protected close(): void {
    this.viewer().nativeElement.close();
  }

  protected step(delta: number): void {
    const count = this.images().length;
    this.current.update((index) => (index === null ? null : (index + delta + count) % count));
  }

  protected scroll(direction: number): void {
    const element = this.strip().nativeElement;
    element.scrollBy({ left: direction * element.clientWidth * 0.8, behavior: 'smooth' });
  }

  protected onBackdrop(event: MouseEvent): void {
    // A click on the dialog element itself (not its content) means the backdrop was clicked.
    if (event.target === this.viewer().nativeElement) {
      this.close();
    }
  }

  protected onKey(event: KeyboardEvent): void {
    if (this.current() === null) return;
    if (event.key === 'ArrowRight') this.step(1);
    if (event.key === 'ArrowLeft') this.step(-1);
  }
}
