import { Injectable, inject } from '@angular/core';
import { Service, Social, UserInfo } from '../models/profileinfo.model';
import { PortfolioStore } from './portfolio-store.service';

@Injectable({
  providedIn: 'root',
})
export class MetaService {
  private readonly store = inject(PortfolioStore);

  get accounts(): Social[] {
    return this.store.data.accounts;
  }

  get personalInformation(): UserInfo {
    return this.store.data.personal;
  }

  get services(): Service[] {
    return this.store.data.services;
  }
}
