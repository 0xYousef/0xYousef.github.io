import { Component, Input } from '@angular/core';
import { Volunteer } from '../../../models/aboutme.model';
import { ImagePipe } from '../../../shared/pipes/asset.pipe';

interface Segment {
  text: string;
  stat: boolean;
}

interface TimelineItem {
  v: Volunteer;
  /** "5 – 12 Mar 2023", "Oct 2021 – Apr 2022" */
  dates: string;
  /** Description split so figures like "20+" or "90%" can be highlighted. */
  segments: Segment[];
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Volunteering as a simple timeline, newest first (same look as Experience, fewer details). */
@Component({
  selector: 'app-volunteers',
  imports: [ImagePipe],
  templateUrl: './volunteers.html',
})
export class Volunteers {
  items: TimelineItem[] = [];

  @Input({ required: true }) set volunteers(list: Volunteer[]) {
    this.items = [...(list ?? [])]
      .sort((a, b) => (parseDate(b.duration.start)?.sort ?? 0) - (parseDate(a.duration.start)?.sort ?? 0))
      .map((v) => ({
        v,
        dates: formatRange(v.duration.start, v.duration.end),
        segments: v.description
          .split(/(\b\d+(?:\.\d+)?[+%])/)
          .filter(Boolean)
          .map((text) => ({ text, stat: /^\d+(?:\.\d+)?[+%]$/.test(text) })),
      }));
  }
}

interface ParsedDate {
  day?: number;
  month: number; // 0-11
  year: number;
  sort: number;
}

/** Parses "5 March 2023" or "October 2021". */
function parseDate(text: string): ParsedDate | null {
  const m = /^\s*(?:(\d{1,2})\s+)?([A-Za-z]+)\s+(\d{4})\s*$/.exec(text ?? '');
  if (!m) return null;
  const month = MONTHS.indexOf(m[2].toLowerCase().slice(0, 3));
  if (month < 0) return null;
  const day = m[1] ? Number(m[1]) : undefined;
  const year = Number(m[3]);
  return { day, month, year, sort: Date.UTC(year, month, day ?? 1) };
}

/** "5 – 12 Mar 2023", "7 – 21 Mar 2022", "Oct 2021 – Apr 2022". Unknown formats are shown as written. */
function formatRange(startText: string, endText: string): string {
  const a = parseDate(startText);
  const b = parseDate(endText);
  if (!a || !b) return [startText, endText].filter(Boolean).join(' – ');
  if (a.day && b.day && a.month === b.month && a.year === b.year) return `${a.day} – ${b.day} ${SHORT[b.month]} ${b.year}`;
  const fmt = (d: ParsedDate, withYear: boolean) => [d.day, SHORT[d.month], withYear ? d.year : undefined].filter((x) => x !== undefined).join(' ');
  return `${fmt(a, a.year !== b.year)} – ${fmt(b, true)}`;
}
