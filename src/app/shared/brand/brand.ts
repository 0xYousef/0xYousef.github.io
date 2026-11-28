import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Name + title, used as the logo in the header. */
@Component({
  selector: 'app-brand',
  imports: [RouterLink],
  template: `
    <a
      routerLink="/"
      class="group inline-flex items-center gap-3 rounded-xl max-[480px]:gap-2 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      aria-label="Yousef Mohamed, home"
    >
      <span class="flex flex-col items-center text-center leading-none">
        <span class="text-[17px] font-bold tracking-[1px] whitespace-nowrap text-fg transition-colors group-hover:text-accent max-[480px]:text-[15px] max-[480px]:tracking-[0.5px] max-[359px]:text-[13px]">
          YOUSEF MOHAMED
        </span>
        @if (subtitle) {
          <span class="mt-1.5 text-[11px] tracking-[2px] whitespace-nowrap text-subtle uppercase max-[359px]:hidden">{{ subtitle }}</span>
        }
      </span>
    </a>
  `,
})
export class Brand {
  @Input() subtitle = 'Software Engineer';
}
