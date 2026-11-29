import { Component, Input } from '@angular/core';
import { Certification } from '../../../models/aboutme.model';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

@Component({
  selector: 'app-certifications',
  imports: [],
  templateUrl: './certifications.html',
})
export class Certifications {
  /** Newest first, by the "Mon YYYY" issue date. */
  sorted: Certification[] = [];

  @Input({ required: true }) set certifications(list: Certification[]) {
    this.sorted = [...(list ?? [])].sort((a, b) => issuedKey(b.issued) - issuedKey(a.issued));
  }
}

/** "Sep 2026" -> 2026 * 12 + 8; unknown formats sort last. */
function issuedKey(text: string): number {
  const m = /([a-z]{3})[a-z]*\.?\s+(\d{4})/i.exec(text ?? '');
  return m ? Number(m[2]) * 12 + Math.max(0, MONTHS.indexOf(m[1].toLowerCase())) : 0;
}
