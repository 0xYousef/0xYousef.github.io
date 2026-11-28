import { Component, DestroyRef, inject } from '@angular/core';
import { Location } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { NAV_LINKS } from '../../shared/nav-links';

/** Animated "page not found" screen for any unknown address. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  templateUrl: './not-found.html',
})
export class NotFound {
  private readonly location = inject(Location);

  /** The address the visitor tried, shown back to them. */
  readonly path = this.location.path() || '/';
  /** Quick links: every page except Home, which has its own button. */
  readonly links = NAV_LINKS.filter((l) => l.path !== '/');

  constructor() {
    // Other pages don't set a title, so put the normal one back when leaving.
    const title = inject(Title);
    const previous = title.getTitle();
    title.setTitle('Page not found · Yousef Mohamed Portfolio');
    inject(DestroyRef).onDestroy(() => title.setTitle(previous));
  }

  goBack(): void {
    this.location.back();
  }
}
