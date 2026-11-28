import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { of, switchMap, tap } from 'rxjs';
import { BlogMeta, Section } from '../../models/blog.model';
import { BlogsService } from '../../services/blogs.service';
import { Navigator } from '../../services/navigator.service';
import { SearchService } from '../../services/search.service';
import { ImagePipe } from '../../shared/pipes/asset.pipe';

/** A content section after normalizing the different spellings used in the JSON files. */
export type ViewSection =
  | { type: 'heading'; text: string; id: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; language: string; caption?: string; snippet: string }
  | { type: 'note' | 'tip'; text: string }
  | { type: 'quote'; text: string; author?: string }
  | { type: 'image'; url: string; caption?: string };

@Component({
  selector: 'app-blog',
  imports: [ImagePipe],
  templateUrl: './blog.html',
})
export class Blog implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly blogsService = inject(BlogsService);
  private readonly navigation = inject(Navigator);
  private readonly search = inject(SearchService);
  private readonly destroyRef = inject(DestroyRef);

  blog: BlogMeta | null = null;
  sections: ViewSection[] = [];
  headings: { text: string; id: string }[] = [];
  loading = true;
  notFound = false;
  /** Index of the code block whose Copy button was just clicked. */
  copiedIndex: number | null = null;

  private copiedTimer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    // React to every id change, so opening another post from this page (e.g. via search) updates it.
    this.route.paramMap
      .pipe(
        tap((params) => {
          const id = params.get('id') ?? '';
          this.blog = this.blogsService.getPostMetaById(id) ?? null;
          this.notFound = !this.blog;
          this.loading = !!this.blog;
          this.sections = [];
          this.headings = [];
          this.copiedIndex = null;
        }),
        switchMap(() => (this.blog ? this.blogsService.getPostById(this.blog.id) : of(undefined))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((post) => {
        this.loading = false;
        if (!post) {
          this.notFound = !this.blog;
          return;
        }
        this.sections = this.normalize(post.content.content);
        this.headings = this.sections.flatMap((s) => (s.type === 'heading' ? [{ text: s.text, id: s.id }] : []));
      });
  }

  openSearch(): void {
    this.search.open();
  }

  async copyCode(snippet: string, index: number): Promise<void> {
    try {
      await navigator.clipboard.writeText(snippet);
    } catch {
      // Clipboard API unavailable or blocked (older browsers, non-HTTPS): fall back to a hidden textarea.
      const area = document.createElement('textarea');
      area.value = snippet;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (!ok) return;
    }
    this.copiedIndex = index;
    clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => (this.copiedIndex = null), 1500);
  }

  goToType(type: string): void {
    this.navigation.goToCategory(type);
  }

  goBack(): void {
    this.navigation.goToCategory(this.blog?.postType ?? 'all');
  }

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Maps JSON section spellings ('paragraph', 'h1') onto the ones the template renders. */
  private normalize(raw: Section[]): ViewSection[] {
    const usedIds = new Map<string, number>();
    const uniqueId = (text: string): string => {
      const base = 'section-' + (text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'heading');
      const n = usedIds.get(base) ?? 0;
      usedIds.set(base, n + 1);
      return n ? `${base}-${n + 1}` : base;
    };

    return raw.flatMap<ViewSection>((s) => {
      switch (s.type) {
        case 'h1':
        case 'h2':
          return [{ type: 'heading', text: s.text, id: uniqueId(s.text) }];
        case 'p':
        case 'paragraph':
          return [{ type: 'p', text: s.text }];
        case 'list':
          return [{ type: 'list', items: s.items }];
        case 'code':
          return [{ type: 'code', language: s.language, caption: s.caption, snippet: s.snippet }];
        case 'note':
        case 'tip':
          return [{ type: s.type, text: s.text }];
        case 'quote':
          return [{ type: 'quote', text: s.text, author: s.author }];
        case 'image':
          return [{ type: 'image', url: s.url, caption: s.caption }];
        default:
          return [];
      }
    });
  }
}
