import { Component, inject, } from '@angular/core';
import { PageLayout } from '../../shared/page-layout/page-layout';
import { SectionLayout } from "../../shared/section-layout/section-layout";
import { ExploreBlogs } from "../../shared/explore-blogs/explore-blogs";
import { ExploreServieces } from "../../shared/explore-services/explore-servieces";
import { WelcomeBoard } from "./welcome-board/welcome-board";
import { MetaService } from '../../services/meta.service';
import { BlogsService } from '../../services/blogs.service';

@Component({
  selector: 'app-home',
  imports: [PageLayout, SectionLayout, ExploreBlogs, ExploreServieces, WelcomeBoard],
  templateUrl: './home.html',
})
export class Home {
  private metaService : MetaService = inject(MetaService)
  /** The blog section is hidden until there is at least one post in MongoDB. */
  readonly hasPosts = inject(BlogsService).posts.length > 0;
  get callMetaService(){
    return this.metaService
  }
}
