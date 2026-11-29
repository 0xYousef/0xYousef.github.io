import { Component, Input } from '@angular/core';
import { Experience } from '../../../models/aboutme.model';
import { ImagePipe } from '../../../shared/pipes/asset.pipe';

interface TimelineItem {
  exp: Experience;
  /** "Feb 2023" */
  start: string;
  /** "May 2023", or "Present" */
  end: string;
  /** "4 mos", "1 yr 2 mos" */
  length: string;
  /** "Software Testing" (data is upper-case) */
  field: string;
  /** Picks the work-mode icon. */
  workMode: 'remote' | 'hybrid' | 'onsite';
  current: boolean;
  /** Shown when the company has no logo: "EL Gameya" -> "EG". */
  initials: string;
  /** Description lines; more than one line is shown as a list of points. */
  points: string[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Career timeline: newest role first, every detail visible. */
@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [ImagePipe],
  templateUrl: './experience.html',
})
export class Experiences {
  items: TimelineItem[] = [];
  summary: { value: string; label: string }[] = [];

  @Input({ required: true }) set experiences(list: Experience[]) {
    // Newest first: current roles ("Present") on top, then by end date, then by start date.
    const endKey = (e: Experience) => (isPresent(e.duration.end) ? '9999-99' : e.duration.end);
    const sorted = [...(list ?? [])].sort(
      (a, b) => endKey(b).localeCompare(endKey(a)) || b.duration.start.localeCompare(a.duration.start),
    );
    this.items = sorted.map((exp) => {
      const current = isPresent(exp.duration.end);
      const months = monthsBetween(exp.duration.start, exp.duration.end);
      return {
        exp,
        start: formatMonth(exp.duration.start),
        end: current ? 'Present' : formatMonth(exp.duration.end),
        length: formatLength(months),
        field: titleCase(exp.field),
        workMode: /remote/i.test(exp.locationType) ? 'remote' : /hybrid/i.test(exp.locationType) ? 'hybrid' : 'onsite',
        current,
        points: exp.description.split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean),
        initials: exp.company.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join(''),
      };
    });

    const totalMonths = sorted.reduce((sum, e) => sum + monthsBetween(e.duration.start, e.duration.end), 0);
    const companies = new Set(sorted.map((e) => e.company.name)).size;
    this.summary = [
      { value: formatLength(totalMonths), label: 'Experience' },
      { value: String(sorted.length), label: sorted.length === 1 ? 'Role' : 'Roles' },
      { value: String(companies), label: companies === 1 ? 'Company' : 'Companies' },
    ];
  }
}

function isPresent(value: string): boolean {
  return !value || /present|now|current/i.test(value);
}

/** "2023-02" -> "Feb 2023". Falls back to the raw text if it isn't YYYY-MM. */
function formatMonth(value: string): string {
  const m = /^(\d{4})-(\d{1,2})/.exec(value);
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : value;
}

/** Inclusive month count, so Feb-May is 4 months. "Present" counts up to this month. */
function monthsBetween(start: string, end: string): number {
  const parse = (v: string) => {
    const m = /^(\d{4})-(\d{1,2})/.exec(v);
    return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : NaN;
  };
  const now = new Date();
  const from = parse(start);
  const to = isPresent(end) ? now.getFullYear() * 12 + now.getMonth() : parse(end);
  return Number.isNaN(from) || Number.isNaN(to) ? 0 : Math.max(1, to - from + 1);
}

function formatLength(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (rest || !years) parts.push(`${rest} mo${rest === 1 ? '' : 's'}`);
  return parts.join(' ');
}

function titleCase(text: string): string {
  return text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}
