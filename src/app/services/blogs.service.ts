import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Blog, BlogMeta, Content } from '../models/blog.model';
import { PortfolioStore } from './portfolio-store.service';

@Injectable({
  providedIn: 'root',
})
export class BlogsService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(PortfolioStore);

  /** Post list from MongoDB (loaded with the rest of the portfolio). */
  get posts(): BlogMeta[] {
    return this.store.data.posts;
  }

  getPostMetaById(id: string): BlogMeta | undefined {
    return this.posts.find((b) => b.id === String(id));
  }

  /** A post with its body, fetched from the API; undefined if missing or unreachable. */
  getPostById(id: string): Observable<Blog | undefined> {
    const meta = this.getPostMetaById(id);
    if (!meta) return of(undefined);
    return this.http.get<Content>(`${environment.apiUrl}/posts/${encodeURIComponent(meta.id)}`).pipe(
      map((content) => ({ meta, content }) as Blog),
      catchError((error) => {
        console.error('Could not load post', meta.id, error);
        return of(undefined);
      }),
    );
  }
}
