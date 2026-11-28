import { Component, inject } from '@angular/core';
import { BlogMeta } from '../../../models/blog.model';
import { Cards } from "../../../shared/cards/cards";
import { BlogsService } from '../../../services/blogs.service';

import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-recent-blogs',
  imports: [Cards, FormsModule],
  templateUrl: './recent-blogs.html',
})
export class RecentBlogs {
  blogs!: BlogMeta[];
  private readonly blogsService = inject(BlogsService);

  ngOnInit(): void {
    this.blogs = this.blogsService.posts;
    // The three most recently published posts, newest first.
    this.filteredBlogs = [...this.blogs].sort((a, b) => b.published.localeCompare(a.published)).slice(0, 3);
  }
  
  filteredBlogs: BlogMeta[] = [];
  
  activeFilter: string = 'All';
  searchTerm: string = '';
  
  get filters(): string[] {
    const categories = new Set<string>(['All']);
    this.blogs.forEach(a => categories.add(a.category));
    return Array.from(categories);
  }

  filterBlogs(): void {
    const searchTermLower = this.searchTerm.toLowerCase();

    let filtered = this.blogs.filter(blog => {
      const matchesSearch = this.searchTerm === '' ||
        blog.title.toLowerCase().includes(searchTermLower) ||
        (blog.description && blog.description.toLowerCase().includes(searchTermLower)) ||
        (blog.postType && blog.postType.toLowerCase().includes(searchTermLower));

      const matchesCategory = this.activeFilter === 'All' ||
        blog.category === this.activeFilter;

      return matchesSearch && matchesCategory;
    });

    this.filteredBlogs = filtered.slice(-3);
  }
}