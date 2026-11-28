import { Component, HostListener, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Brand } from '../../shared/brand/brand';
import { ThemeToggle } from '../../shared/theme-toggle/theme-toggle';

/** Slim top bar: logo + Hire Me. Page navigation lives in the bottom dock (app-dock). */
@Component({
  selector: 'app-header',
  imports: [RouterLink, Brand, ThemeToggle],
  templateUrl: './header.html',
})
export class Header {
  /** True once the page is scrolled, so the bar turns solid. */
  readonly scrolled = signal(false);

  @HostListener('window:scroll')
  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}
