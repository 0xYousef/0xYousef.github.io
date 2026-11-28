import { Component, inject } from '@angular/core';
import { ThemeService } from '../../services/theme.service';

/** Sun/moon button that switches between light and dark themes. */
@Component({
  selector: 'app-theme-toggle',
  template: `
    <button
      class="relative flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-fg/10 bg-fg/[0.04] text-fg-3 transition-colors duration-300 hover:border-brand/50 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      type="button"
      [attr.aria-label]="isDark() ? 'Switch to light theme' : 'Switch to dark theme'"
      [attr.title]="isDark() ? 'Light theme' : 'Dark theme'"
      (click)="toggle($event)"
    >
      <!-- Sun (shown in dark theme) -->
      <svg
        class="absolute size-5 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
        [class]="isDark() ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'"
        viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <!-- Moon (shown in light theme) -->
      <svg
        class="absolute size-5 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
        [class]="isDark() ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'"
        viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
      >
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      </svg>
    </button>
  `,
})
export class ThemeToggle {
  private readonly theme = inject(ThemeService);
  protected readonly isDark = () => this.theme.theme() === 'dark';

  protected toggle(event: MouseEvent): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.theme.toggle({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  }
}
