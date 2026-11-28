import { Component, inject } from '@angular/core';
import { Navigator } from '../../services/navigator.service';

@Component({
  selector: 'app-explore-blogs',
  imports: [],
  templateUrl: './explore-blogs.html',
})
export class ExploreBlogs {
  readonly categories = [
    {
      type: 'project',
      label: 'Projects',
      description: 'Discover innovative projects built with modern technologies.',
    },
    {
      type: 'article',
      label: 'Articles',
      description: 'Read technical articles and blogs on development topics.',
    },
  ];

  private readonly navigator = inject(Navigator);

  selectedType(type: string): void {
    this.navigator.goToCategory(type);
  }
}
