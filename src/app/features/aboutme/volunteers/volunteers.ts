import { Component, ElementRef, HostListener, Input, afterNextRender, signal, viewChild } from '@angular/core';
import { Volunteer } from '../../../models/aboutme.model';
import { ImagePipe } from '../../../shared/pipes/asset.pipe';

interface Segment {
  text: string;
  stat: boolean;
}

interface ImpactStat {
  value: string;
  label: string;
}

interface VolunteerCard {
  v: Volunteer;
  dates: string;
  length: string;
  segments: Segment[];
  stats: ImpactStat[];
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Volunteering: an at-a-glance strip, the newest role as a wide featured card,
 * the rest side by side. Figures in descriptions ("20+", "90%") become impact stats.
 */
@Component({
  selector: 'app-volunteers',
  imports: [ImagePipe],
  standalone: true,
  templateUrl: './volunteers.html',
})
export class Volunteers {
  cards: VolunteerCard[] = [];
  summary: { value: string; label: string }[] = [];

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  /** Index of the card nearest the start of the track. */
  readonly active = signal(0);
  readonly atStart = signal(true);
  readonly atEnd = signal(false);

  constructor() {
    afterNextRender(() => this.onScroll());
  }

  /** Fades the edge(s) that have more cards beyond them. */
  edgeFade(): string {
    const start = this.atStart();
    const end = this.atEnd();
    if (start && end) return '';
    if (start) return 'mask-[linear-gradient(to_right,black_calc(100%_-_64px),transparent)]';
    if (end) return 'mask-[linear-gradient(to_right,transparent,black_48px)]';
    return 'mask-[linear-gradient(to_right,transparent,black_48px,black_calc(100%_-_64px),transparent)]';
  }

  @HostListener('window:resize')
  protected onResize(): void {
    this.onScroll();
  }

  /** Updates the dots and arrow states from the scroll position. */
  onScroll(): void {
    const el = this.track()?.nativeElement;
    if (!el) return;
    const items = ([...el.children] as HTMLElement[]).slice(0, this.cards.length); // skip the spacer
    const left = el.scrollLeft;
    let nearest = 0;
    items.forEach((item, i) => {
      if (Math.abs(item.offsetLeft - el.offsetLeft - left) < Math.abs(items[nearest].offsetLeft - el.offsetLeft - left)) nearest = i;
    });
    this.atStart.set(left <= 4);
    this.active.set(nearest);
    this.atEnd.set(nearest === items.length - 1);
  }

  goTo(index: number): void {
    const el = this.track()?.nativeElement;
    const item = el?.children[index] as HTMLElement | undefined;
    if (!el || !item) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: item.offsetLeft - el.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
  }

  step(direction: 1 | -1): void {
    this.goTo(Math.min(this.cards.length - 1, Math.max(0, this.active() + direction)));
  }

  @Input({ required: true }) set volunteers(list: Volunteer[]) {
    const sorted = [...(list ?? [])].sort(
      (a, b) => (parseDate(b.duration.start)?.sort ?? 0) - (parseDate(a.duration.start)?.sort ?? 0),
    );
    this.cards = sorted.map((v) => ({
      v,
      dates: formatRange(v.duration.start, v.duration.end),
      length: formatLength(v.duration.start, v.duration.end),
      segments: highlightStats(v.description),
      stats: extractStats(v.description),
    }));

    const orgs = new Set(sorted.map((v) => v.company)).size;
    const skills = new Set(sorted.flatMap((v) => v.skills.map((s) => s.toLowerCase()))).size;
    const years = sorted
      .flatMap((v) => [parseDate(v.duration.start)?.year, parseDate(v.duration.end)?.year])
      .filter((y): y is number => !!y);
    const span = years.length ? `${Math.min(...years)} – ${Math.max(...years)}` : '';
    this.summary = [
      { value: String(orgs), label: orgs === 1 ? 'Organisation' : 'Organisations' },
      { value: String(skills), label: 'Skills practised' },
      ...(span ? [{ value: span, label: 'Active' }] : []),
    ];
  }
}

interface ParsedDate {
  day?: number;
  month: number; // 0-11
  year: number;
  sort: number;
}

/** Parses "5 March 2023" or "October 2021" (the formats used in volunteers.json). */
function parseDate(text: string): ParsedDate | null {
  const m = /^\s*(?:(\d{1,2})\s+)?([A-Za-z]+)\s+(\d{4})\s*$/.exec(text);
  if (!m) return null;
  const month = MONTHS.findIndex((name) => name.startsWith(m[2].toLowerCase().slice(0, 3)));
  if (month < 0) return null;
  const day = m[1] ? Number(m[1]) : undefined;
  const year = Number(m[3]);
  return { day, month, year, sort: Date.UTC(year, month, day ?? 1) };
}

/** "5 – 12 Mar 2023", "7 – 21 Mar 2022", "Oct 2021 – Apr 2022". Unknown formats are shown as written. */
function formatRange(startText: string, endText: string): string {
  const a = parseDate(startText);
  const b = parseDate(endText);
  if (!a || !b) return `${startText} – ${endText}`;
  const fmt = (d: ParsedDate, withYear = true) =>
    [d.day, SHORT[d.month], withYear ? d.year : undefined].filter((x) => x !== undefined).join(' ');
  if (a.day && b.day && a.month === b.month && a.year === b.year) return `${a.day} – ${b.day} ${SHORT[b.month]} ${b.year}`;
  return `${fmt(a, a.year !== b.year)} – ${fmt(b)}`;
}

/** "1 week", "2 weeks", "7 months". */
function formatLength(startText: string, endText: string): string {
  const a = parseDate(startText);
  const b = parseDate(endText);
  if (!a || !b) return '';
  if (a.day && b.day) {
    const days = Math.round((b.sort - a.sort) / 86_400_000) + 1;
    if (days < 14) return days <= 7 ? '1 week' : `${days} days`;
    if (days < 60) return `${Math.round(days / 7)} weeks`;
  }
  const months = (b.year - a.year) * 12 + (b.month - a.month) + (a.day && b.day ? 0 : 1);
  return `${months} month${months === 1 ? '' : 's'}`;
}

/** Marks figures like "20+" or "90%" so they can be highlighted. */
function highlightStats(text: string): Segment[] {
  return text
    .split(/(\b\d+(?:\.\d+)?(?:\+|%))/)
    .filter(Boolean)
    .map((part) => ({ text: part, stat: /^\d+(?:\.\d+)?(?:\+|%)$/.test(part) }));
}

const STOP = new Set(['in', 'during', 'through', 'to', 'by', 'with', 'at', 'for', 'and', 'on', 'from', 'across']);

/**
 * Turns "Assisted 20+ newcomers in ..." into { value: "20+", label: "newcomers assisted" }
 * and "Resolved 90% of technical issues during ..." into { value: "90%", label: "technical issues resolved" }.
 */
function extractStats(text: string): ImpactStat[] {
  const stats: ImpactStat[] = [];
  const re = /(?:\b(\w+ed)\s+)?\b(\d+(?:\.\d+)?(?:\+|%))\s+(?:of\s+)?([^.,;:]+)/gi;
  for (const m of text.matchAll(re)) {
    const noun: string[] = [];
    for (const word of m[3].trim().split(/\s+/)) {
      if (STOP.has(word.toLowerCase()) || noun.length === 3) break;
      noun.push(word);
    }
    if (!noun.length) continue;
    const verb = m[1] ? ' ' + m[1].toLowerCase() : '';
    stats.push({ value: m[2], label: noun.join(' ') + verb });
  }
  return stats;
}
