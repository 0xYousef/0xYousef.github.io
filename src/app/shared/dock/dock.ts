import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { NAV_LINKS } from '../nav-links';

/** Floating navigation bar at the bottom centre of every page, with a sliding active highlight. */
@Component({
  selector: 'app-dock',
  imports: [RouterLink],
  templateUrl: './dock.html',
  host: { class: 'contents' },
})
export class Dock {
  private readonly router = inject(Router);
  readonly links = NAV_LINKS;

  /** Index of the link matching the current page, or -1 (no highlight) if none does. */
  readonly activeIndex = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.indexFor(this.router.url)),
    ),
    { initialValue: this.indexFor(this.router.url) },
  );

  private indexFor(url: string): number {
    const path = url.split(/[?#]/)[0];
    return this.links.findIndex((l) => (l.path === '/' ? path === '/' : path === l.path || path.startsWith(l.path + '/')));
  }
}
