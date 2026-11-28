import { Component, inject } from '@angular/core';
import { Social, UserInfo } from '../../models/profileinfo.model';
import { Accounts } from '../../shared/accounts/accounts';
import { ImagePipe } from '../../shared/pipes/asset.pipe';
import { PortfolioStore } from '../../services/portfolio-store.service';

@Component({
  selector: 'app-footer',
  imports: [Accounts, ImagePipe],
  templateUrl: './footer.html',
})
export class Footer {
  private readonly store = inject(PortfolioStore);
  readonly userInfo: UserInfo = this.store.data.personal;
  readonly accounts: Social[] = this.store.data.accounts;
  readonly year = new Date().getFullYear();
  readonly emailIcon = this.store.assetLink('email');
  readonly phoneIcon = this.store.assetLink('phone-icon');

  /**
   * Dialable tel: link. Drops the local trunk "0" written after the country code
   * ("+20 0100-..." -> "+20100..."), which international dialing does not use.
   */
  get phoneHref(): string {
    return 'tel:' + this.userInfo.phone.replace(/^(\+\d{1,3})\s*0/, '$1').replace(/[^\d+]/g, '');
  }
}
