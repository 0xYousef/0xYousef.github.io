import { Component, DestroyRef, inject } from '@angular/core';
import { Location } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { NAV_LINKS } from '../../shared/nav-links';

/** "Page not found" screen: a magnifying glass searches while a failed check prints below. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  templateUrl: './not-found.html',
  styles: `
    @media (prefers-reduced-motion: no-preference) {
      /* The magnifying glass wanders around, looking for the page. */
      .nf-search {
        animation: nf-search 7s ease-in-out infinite;
      }
      @keyframes nf-search {
        0%, 100% { transform: translate(0, 0) rotate(0deg); }
        20% { transform: translate(-9%, -6%) rotate(-8deg); }
        40% { transform: translate(7%, -9%) rotate(6deg); }
        60% { transform: translate(9%, 5%) rotate(10deg); }
        80% { transform: translate(-6%, 7%) rotate(-5deg); }
      }

      /* Scan line sweeping down the lens. */
      .nf-scan {
        animation: nf-scan 2.4s cubic-bezier(0.45, 0, 0.55, 1) infinite;
      }
      @keyframes nf-scan {
        0% { transform: translateY(-110%); }
        100% { transform: translateY(560%); }
      }

      /* Terminal lines appear one after another, then the cursor blinks. */
      .nf-line {
        opacity: 0;
        animation: nf-line 0.45s ease-out var(--d, 0s) forwards;
      }
      @keyframes nf-line {
        from { opacity: 0; transform: translateX(-6px); }
        to { opacity: 1; transform: none; }
      }
      .nf-cursor {
        animation: nf-blink 1s steps(1) infinite;
      }
      @keyframes nf-blink {
        50% { opacity: 0; }
      }
    }
  `,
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
    title.setTitle(`Page not found · ${previous}`);
    inject(DestroyRef).onDestroy(() => title.setTitle(previous));
  }

  goBack(): void {
    this.location.back();
  }
}
