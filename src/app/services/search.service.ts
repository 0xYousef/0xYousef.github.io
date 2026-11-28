import { Injectable, inject, signal } from '@angular/core';
import { BlogsService } from './blogs.service';
import { MetaService } from './meta.service';
import { BlogMeta } from '../models/blog.model';

export type SearchKind = 'Service' | 'Blog';

export interface SearchItem {
  kind: SearchKind;
  title: string;
  subtitle: string;
  /** Extra text that is searched but not shown (tags, category, ...). */
  keywords: string[];
  /** Router commands passed to `router.navigate`. */
  link: (string | number)[];
  /** Optional query params for the link. */
  queryParams?: Record<string, string>;
}

export interface SearchResult {
  item: SearchItem;
  score: number;
}

/** Lower-cases and strips accents so "Café" matches "cafe". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function tokenize(query: string): string[] {
  return normalize(query).split(/\s+/).filter(Boolean);
}

/** Every token must appear in a blog's title, description, tags, field, category or type. */
export function blogMatches(blog: BlogMeta, tokens: string[]): boolean {
  if (tokens.length === 0) return true;
  const haystack = normalize(
    [blog.title, blog.description, blog.field, blog.category, blog.postType, ...blog.tags].join(' '),
  );
  return tokens.every((t) => haystack.includes(t));
}

/** Holds the site-wide search index and the open/closed state of the search panel. */
@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly blogs = inject(BlogsService);
  private readonly meta = inject(MetaService);

  readonly isOpen = signal(false);
  readonly initialQuery = signal('');

  private readonly index: SearchItem[] = [
    ...this.meta.services.map<SearchItem>((s) => ({
      kind: 'Service',
      title: s.name,
      subtitle: s.description,
      keywords: [],
      link: ['/services'],
    })),
    ...this.blogs.posts.map<SearchItem>((b) => ({
      kind: 'Blog',
      title: b.title,
      subtitle: `${b.postType === 'project' ? 'Project' : 'Article'} · ${b.field} · ${b.tags.join(', ')}`,
      keywords: [b.description, b.category, b.postType, ...b.tags],
      link: ['/blogs', b.postType, b.id],
    })),
  ];

  open(query = ''): void {
    this.initialQuery.set(query);
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  /** Items shown before the user types anything: the newest posts. */
  get suggestions(): SearchItem[] {
    return this.index
      .filter((i) => i.kind === 'Blog')
      .sort((a, b) => this.lastModified(b) - this.lastModified(a))
      .slice(0, 5);
  }

  search(query: string): SearchResult[] {
    const tokens = tokenize(query);
    if (tokens.length === 0) return [];

    const results: SearchResult[] = [];
    for (const item of this.index) {
      const title = normalize(item.title);
      const subtitle = normalize(item.subtitle);
      const keywords = normalize(item.keywords.join(' '));

      let score = 0;
      let allMatched = true;
      for (const t of tokens) {
        if (title.startsWith(t)) score += 12;
        else if (new RegExp(`\\b${escapeRegExp(t)}`).test(title)) score += 8;
        else if (title.includes(t)) score += 5;
        else if (keywords.includes(t)) score += 3;
        else if (subtitle.includes(t)) score += 2;
        else {
          allMatched = false;
          break;
        }
      }
      if (allMatched) results.push({ item, score: score + KIND_BOOST[item.kind] });
    }
    return results.sort((a, b) => b.score - a.score);
  }

  private lastModified(item: SearchItem): number {
    const blog = this.blogs.getPostMetaById(String(item.link[2]));
    return blog ? Date.parse(blog.last_modified) : 0;
  }
}

const KIND_BOOST: Record<SearchKind, number> = { Service: 0, Blog: 0 };

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
