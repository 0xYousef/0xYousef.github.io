import { Component, Input } from '@angular/core';
import { RevealDirective } from '../reveal.directive';

@Component({
  selector: 'app-section-layout',
  imports: [RevealDirective],
  templateUrl: './section-layout.html',
})
export class SectionLayout {
  /** Small orange label above the heading, e.g. "What I do". */
  @Input() eyebrow?: string;
  /** Page-level heading (h2). Sections with a title also get the orange spotlight background. */
  @Input() title?: string;
  /** Section-level heading (h3). */
  @Input() subtitle?: string;
  @Input() description?: string;
  /** Dark contrast band in both themes (see `.force-dark` in styles.css). */
  @Input() dark = false;

  get hasHeader(): boolean {
    return !!(this.eyebrow || this.title || this.subtitle || this.description);
  }
}
