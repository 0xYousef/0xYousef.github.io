import { HttpClient } from '@angular/common/http';
import { DOCUMENT, Injectable, inject } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
import { Certification, Education, Experience, Skill, Volunteer } from '../models/aboutme.model';
import { BlogMeta } from '../models/blog.model';
import { Service, Social, UserInfo } from '../models/profileinfo.model';
import { faceIcon } from '../utils/read-assets.util';

/** Shape of GET {apiUrl}/portfolio (server/api/_lib/portfolio.mjs). */
export interface Portfolio {
  personal: UserInfo;
  accounts: Social[];
  services: Service[];
  experiences: Experience[];
  education: Education;
  skills: Skill[];
  certificates: Certification[];
  volunteers: Volunteer[];
  /** Cloudinary link of every asset, by title. */
  assets: Record<string, string>;
  posts: BlogMeta[];
}

const EMPTY: Portfolio = {
  personal: { title: '', email: '', name: '', phone: '', image: '', cv: '', address: '' },
  accounts: [],
  services: [],
  experiences: [],
  education: {} as Education,
  skills: [],
  certificates: [],
  volunteers: [],
  assets: {},
  posts: [],
};

/**
 * Live portfolio data from MongoDB, through the read-only API in server/.
 * Loaded once before the app renders (see app.config.ts), so the other services can read it
 * synchronously.
 */
@Injectable({ providedIn: 'root' })
export class PortfolioStore {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private current: Portfolio = EMPTY;
  /** True when the API could not be reached; pages render empty instead of failing. */
  failed = false;

  get data(): Portfolio {
    return this.current;
  }

  async load(): Promise<void> {
    try {
      this.current = { ...EMPTY, ...(await firstValueFrom(this.http.get<Portfolio>(`${environment.apiUrl}/portfolio`).pipe(timeout(15000)))) };
      this.updateTabIcon(this.current.personal.image);
      if (this.current.personal.name) this.document.title = `${this.current.personal.name} Portfolio`;
    } catch (err) {
      this.failed = true;
      console.error('Could not load portfolio data from the API', err);
    }
  }

  /** Keeps the tab icon in sync with the profile photo in MongoDB (index.html has a default). */
  private updateTabIcon(photo: string): void {
    const set = (rel: string, href: string) => {
      const link = this.document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (link && href && link.href !== href) link.href = href;
    };
    set('icon', faceIcon(photo, 128, true));
    set('apple-touch-icon', faceIcon(photo, 180, false));
  }

  assetLink(title: string): string {
    return this.current.assets[title] ?? '';
  }
}
