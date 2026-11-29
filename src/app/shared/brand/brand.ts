import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MetaService } from '../../services/meta.service';

/** Name + title from MongoDB `user-info`, used as the logo in the header. */
@Component({
  selector: 'app-brand',
  imports: [RouterLink],
  template: `
    <a
      routerLink="/"
      class="group inline-flex items-center gap-3 rounded-xl max-[480px]:gap-2 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      [attr.aria-label]="user.name + ', home'"
    >
      <span class="flex flex-col items-center text-center leading-none">
        <span class="text-[17px] font-bold tracking-[1px] whitespace-nowrap text-fg uppercase transition-colors group-hover:text-accent max-[480px]:text-[15px] max-[480px]:tracking-[0.5px] max-[359px]:text-[13px]">
          {{ user.name }}
        </span>
        @if (user.title) {
          <span class="mt-1.5 text-[11px] tracking-[2px] whitespace-nowrap text-subtle uppercase max-[359px]:hidden">{{ user.title }}</span>
        }
      </span>
    </a>
  `,
})
export class Brand {
  protected readonly user = inject(MetaService).personalInformation;
}
