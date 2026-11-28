import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

export type Theme = 'light' | 'dark';
const STORAGE_KEY = 'theme';

/**
 * Light/dark theme. Until the visitor picks one, the site follows their system setting
 * (pure CSS, see styles.css). Picking one sets <html data-theme> and remembers it;
 * index.html re-applies it before first paint so there is no flash.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly root = this.document.documentElement;
  private readonly media = this.document.defaultView?.matchMedia('(prefers-color-scheme: light)');

  readonly theme = signal<Theme>(this.current());

  constructor() {
    // Follow system changes while the visitor hasn't chosen a theme.
    this.media?.addEventListener('change', () => {
      if (!this.root.hasAttribute('data-theme')) this.theme.set(this.current());
    });
  }

  /** Switches theme; `origin` is where the circular reveal starts (e.g. the toggle button). */
  toggle(origin?: { x: number; y: number }): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    const apply = () => {
      this.root.setAttribute('data-theme', next);
      this.theme.set(next);
    };
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage blocked: the choice still applies for this visit */
    }

    const reduceMotion = this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!this.document.startViewTransition || reduceMotion) {
      apply();
      return;
    }

    const win = this.document.defaultView!;
    const x = origin?.x ?? win.innerWidth / 2;
    const y = origin?.y ?? 0;
    const radius = Math.hypot(Math.max(x, win.innerWidth - x), Math.max(y, win.innerHeight - y));
    this.root.style.setProperty('--tx', `${x}px`);
    this.root.style.setProperty('--ty', `${y}px`);
    this.root.style.setProperty('--tr', `${radius}px`);
    this.root.classList.add('theme-switch');
    const transition = this.document.startViewTransition(apply);
    transition.finished.finally(() => this.root.classList.remove('theme-switch'));
  }

  private current(): Theme {
    const set = this.root.getAttribute('data-theme');
    if (set === 'light' || set === 'dark') return set;
    return this.media?.matches ? 'light' : 'dark';
  }
}
