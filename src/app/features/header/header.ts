import { Component, DestroyRef, DOCUMENT, HostListener, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import { Brand } from '../../shared/brand/brand';
import { NAV_LINKS } from '../../shared/nav-links';

@Component({
  selector: 'app-header',
  imports: [RouterModule, Brand],
  templateUrl: './header.html',
})
export class Header {
  private readonly document = inject(DOCUMENT);

  readonly links = NAV_LINKS;
  readonly menuOpen = signal(false);
  /** True once the page is scrolled, so the bar turns solid. */
  readonly scrolled = signal(false);

  constructor() {
    // Close the mobile menu whenever the page changes.
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => this.menuOpen.set(false));

    // Stop the page behind the open mobile menu from scrolling.
    effect(() => {
      this.document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
    });
  }

  @HostListener('window:scroll')
  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.menuOpen.set(false);
  }

  @HostListener('window:resize')
  protected onResize(): void {
    if (window.innerWidth > 1200) this.menuOpen.set(false);
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
