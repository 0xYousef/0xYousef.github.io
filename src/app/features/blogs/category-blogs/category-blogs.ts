import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Cards } from '../../../shared/cards/cards';
import { BlogMeta } from '../../../models/blog.model';
import { SectionLayout } from '../../../shared/section-layout/section-layout';
import { PageLayout } from '../../../shared/page-layout/page-layout';
import { BlogsService } from '../../../services/blogs.service';
import { blogMatches, tokenize } from '../../../services/search.service';

@Component({
  selector: 'app-category-blogs',
  standalone: true,
  imports: [Cards, SectionLayout, PageLayout, FormsModule],
  templateUrl: './category-blogs.html',
})
export class CategoryBlogs implements OnInit {
  blogs: BlogMeta[] = [];
  filteredBlogs: BlogMeta[] = [];

  activeFilter: string = 'All';
  searchTerm: string = '';


  private blogServices = inject(BlogsService);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    // /blogs/project and /blogs/article show only that type; /blogs/all shows everything.
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const type = params.get('type') ?? 'all';
      this.blogs = this.blogServices.posts.filter((b) => type === 'all' || b.postType === type);
      this.activeFilter = 'All';
      this.filterBlogs();
    });

    // Pre-fill the search from links like /blogs/all?q=angular (used by the site search).
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.searchTerm = params.get('q') ?? '';
      this.filterBlogs();
    });
  }

  get filters(): string[] {
    const categories = new Set<string>(['All']);
    this.blogs.forEach((blog) => categories.add(blog.category));
    return Array.from(categories);
  }

  /** Filters by search text (title, description, tags, field, category, type) and category. */
  filterBlogs(): void {
    const tokens = tokenize(this.searchTerm);
    this.filteredBlogs = this.blogs.filter(
      (blog) =>
        blogMatches(blog, tokens) && (this.activeFilter === 'All' || blog.category === this.activeFilter),
    );
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.filterBlogs();
  }
}
