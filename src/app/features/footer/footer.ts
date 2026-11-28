import { Component } from '@angular/core';
import { Social, UserInfo } from '../../models/profileinfo.model';
import { Accounts } from '../../shared/accounts/accounts';
import { IconPipe } from '../../shared/pipes/asset.pipe';
import ACCOUNTS_DATA from '../../../assets/db/accounts.json';
import PERSONAL_DATA from '../../../assets/db/personal_data.json';

@Component({
  selector: 'app-footer',
  imports: [Accounts, IconPipe],
  templateUrl: './footer.html',
})
export class Footer {
  readonly userInfo = PERSONAL_DATA as UserInfo;
  readonly accounts = ACCOUNTS_DATA as Social[];
  readonly year = new Date().getFullYear();

  /**
   * Dialable tel: link. Drops the local trunk "0" written after the country code
   * ("+20 0100-..." -> "+20100..."), which international dialing does not use.
   */
  get phoneHref(): string {
    return 'tel:' + this.userInfo.phone.replace(/^(\+\d{1,3})\s*0/, '$1').replace(/[^\d+]/g, '');
  }
}
