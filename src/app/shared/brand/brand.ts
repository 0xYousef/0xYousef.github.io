import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** "YM" monogram + name, used as the logo in the header and footer. */
@Component({
  selector: 'app-brand',
  imports: [RouterLink],
  template: `
    <a
      routerLink="/"
      class="group inline-flex items-center gap-3 rounded-xl max-[480px]:gap-2 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      aria-label="Yousef Mohamed, home"
    >
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-brand-light to-brand font-sans text-[15px] font-bold tracking-[0.5px] text-black shadow-[0_6px_20px_rgba(245,157,26,0.35)] transition-transform duration-300 group-hover:-rotate-6"
        aria-hidden="true"
        >YM</span
      >
      <span class="flex flex-col text-left leading-none max-[359px]:hidden">
        <span class="text-[17px] font-bold tracking-[1px] whitespace-nowrap text-fg transition-colors group-hover:text-accent max-[480px]:text-[15px] max-[480px]:tracking-[0.5px]">
          YOUSEF MOHAMED
        </span>
        @if (subtitle) {
          <span class="mt-1.5 text-[11px] tracking-[2px] whitespace-nowrap text-subtle uppercase">{{ subtitle }}</span>
        }
      </span>
    </a>
  `,
})
export class Brand {
  @Input() subtitle = 'Software Engineer';
}
