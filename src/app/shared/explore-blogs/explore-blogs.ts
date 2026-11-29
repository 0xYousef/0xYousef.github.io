import { Component, inject } from '@angular/core';
import { BlogMeta } from '../../models/blog.model';
import { BlogsService } from '../../services/blogs.service';
import { Navigator } from '../../services/navigator.service';
import { ImagePipe } from '../pipes/asset.pipe';

interface Category {
  type: string;
  /** "Projects", "Articles" */
  label: string;
  count: number;
  /** Newest post in the category (its cover becomes the card background). */
  latest: BlogMeta;
  /** Most used tags in the category. */
  tags: string[];
}

/** One card per post type, built entirely from the posts in MongoDB. */
@Component({
  selector: 'app-explore-blogs',
  imports: [ImagePipe],
  templateUrl: './explore-blogs.html',
})
export class ExploreBlogs {
  private readonly navigator = inject(Navigator);
  private readonly posts = inject(BlogsService).posts;

  readonly total = this.posts.length;
  readonly categories: Category[] = groupByType(this.posts);

  selectedType(type: string): void {
    this.navigator.goToCategory(type);
  }
}

function groupByType(posts: BlogMeta[]): Category[] {
  const groups = new Map<string, BlogMeta[]>();
  for (const post of posts) groups.set(post.postType, [...(groups.get(post.postType) ?? []), post]);

  return [...groups].map(([type, list]) => {
    const newest = [...list].sort((a, b) => b.published.localeCompare(a.published));
    const tagCount = new Map<string, number>();
    for (const tag of list.flatMap((p) => p.tags)) tagCount.set(tag, (tagCount.get(tag) ?? 0) + 1);
    return {
      type,
      label: plural(type),
      count: list.length,
      latest: newest[0],
      tags: [...tagCount].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([tag]) => tag),
    };
  });
}

/** "project" -> "Projects", "case study" -> "Case Studies". */
function plural(type: string): string {
  const word = type.replace(/\b\w/g, (c) => c.toUpperCase());
  return /y$/.test(word) ? word.slice(0, -1) + 'ies' : word + 's';
}
