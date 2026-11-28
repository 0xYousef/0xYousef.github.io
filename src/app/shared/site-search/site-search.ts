import {
  Component,
  DOCUMENT,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { SearchItem, SearchKind, SearchService, normalize, tokenize } from '../../services/search.service';

interface Segment {
  text: string;
  match: boolean;
}

interface Group {
  kind: SearchKind;
  label: string;
  items: { item: SearchItem; index: number }[];
}

const GROUP_LABELS: Record<SearchKind, string> = { Service: 'Services', Blog: 'Blogs' };
const MAX_PER_GROUP = 6;

/** Site-wide search panel. Opened from the header button, Ctrl/Cmd+K or "/". */
@Component({
  selector: 'app-site-search',
  templateUrl: './site-search.html',
})
export class SiteSearch {
  protected readonly search = inject(SearchService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  protected readonly query = signal('');
  protected readonly active = signal(0);

  private readonly input = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly list = viewChild<ElementRef<HTMLElement>>('resultList');

  private readonly tokens = computed(() => tokenize(this.query()));

  /** Results grouped by kind; groups are ordered by their best match. */
  protected readonly groups = computed<Group[]>(() => {
    const q = this.query().trim();
    const ordered: SearchItem[] = q
      ? this.search.search(q).map((r) => r.item)
      : this.search.suggestions;

    const byKind = new Map<SearchKind, SearchItem[]>();
    for (const item of ordered) {
      const bucket = byKind.get(item.kind) ?? [];
      if (bucket.length < MAX_PER_GROUP) bucket.push(item);
      byKind.set(item.kind, bucket);
    }

    let index = 0;
    return [...byKind.entries()].map(([kind, items]) => ({
      kind,
      label: q ? GROUP_LABELS[kind] : kind === 'Blog' ? 'Latest posts' : GROUP_LABELS[kind],
      items: items.map((item) => ({ item, index: index++ })),
    }));
  });

  protected readonly flat = computed(() => this.groups().flatMap((g) => g.items.map((i) => i.item)));

  protected readonly blogMatchCount = computed(() =>
    this.query().trim() ? this.search.search(this.query()).filter((r) => r.item.kind === 'Blog').length : 0,
  );

  constructor() {
    effect(() => {
      const open = this.search.isOpen();
      this.document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        this.query.set(this.search.initialQuery());
        this.active.set(0);
        setTimeout(() => this.input()?.nativeElement.focus());
      }
    });
  }

  @HostListener('document:keydown', ['$event'])
  protected onGlobalKey(event: KeyboardEvent): void {
    const isShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
    const target = event.target as HTMLElement | null;
    const typing = !!target?.closest('input, textarea, select, [contenteditable="true"]');
    const isSlash = event.key === '/' && !typing && !this.search.isOpen();

    if (isShortcut || isSlash) {
      event.preventDefault();
      this.search.isOpen() ? this.close() : this.search.open();
    }
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.active.set(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.flat().length;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (count) this.setActive((this.active() + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (count) this.setActive((this.active() - 1 + count) % count);
        break;
      case 'Enter': {
        event.preventDefault();
        const item = this.flat()[this.active()];
        if (item) this.go(item);
        break;
      }
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
    }
  }

  protected setActive(index: number): void {
    this.active.set(index);
    const el = this.list()?.nativeElement.querySelector<HTMLElement>(`[data-index="${index}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }

  protected go(item: SearchItem): void {
    this.close();
    this.router.navigate(item.link, { queryParams: item.queryParams });
  }

  protected seeAllBlogs(): void {
    const q = this.query().trim();
    this.close();
    this.router.navigate(['/blogs', 'all'], { queryParams: { q } });
  }

  protected clear(): void {
    this.onInput('');
    this.input()?.nativeElement.focus();
  }

  protected close(): void {
    this.search.close();
  }

  /** Splits text into plain and matching parts so matches can be highlighted without innerHTML. */
  protected highlight(text: string): Segment[] {
    const tokens = this.tokens();
    if (!tokens.length || !text) return [{ text, match: false }];

    // Normalizing can change string length (accents), which would misalign the marks.
    const normalized = normalize(text);
    const lower = normalized.length === text.length ? normalized : text.toLowerCase();
    const marks = new Array<boolean>(text.length).fill(false);
    for (const t of tokens) {
      let from = 0;
      let at: number;
      while ((at = lower.indexOf(t, from)) !== -1) {
        marks.fill(true, at, at + t.length);
        from = at + t.length;
      }
    }

    const segments: Segment[] = [];
    for (let i = 0; i < text.length; i++) {
      const last = segments[segments.length - 1];
      if (last && last.match === marks[i]) last.text += text[i];
      else segments.push({ text: text[i], match: marks[i] });
    }
    return segments;
  }
}
