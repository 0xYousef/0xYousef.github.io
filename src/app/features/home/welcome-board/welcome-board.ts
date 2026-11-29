import { Component, inject } from '@angular/core';
import { Social, UserInfo } from '../../../models/profileinfo.model';
import { Accounts } from '../../../shared/accounts/accounts';
import { MetaService } from '../../../services/meta.service';
import { openMail } from '../../../utils/open_mail.util';
import { ImagePipe } from '../../../shared/pipes/asset.pipe';
import { HEADSHOT_TRANSFORM } from '../../../utils/read-assets.util';

@Component({
  selector: 'app-welcome-board',
  imports: [Accounts, ImagePipe],
  templateUrl: './welcome-board.html',
})
export class WelcomeBoard {
  /** Cloudinary face crop of the profile photo from Atlas `user-info`. */
  protected readonly headshot = HEADSHOT_TRANSFORM;

  /** Stats from MongoDB `user-info.stats`, each with an icon picked from its label. */
  get stats(): { value: string; label: string; icon: string }[] {
    return (this.userInfo.stats ?? []).map((s) => ({ ...s, icon: statIcon(s.label) }));
  }
  private meta : MetaService = inject(MetaService) 
  userInfo !: UserInfo 
  accounts !: Social[];

  ngOnInit(): void {
    this.userInfo = this.meta.personalInformation
    this.accounts = this.meta.accounts
  }
  send(){
    openMail()
  }
}

/** SVG path data (24x24) for a stat, chosen by keywords in its label. */
function statIcon(label: string): string {
  if (/experience|year|role/i.test(label)) return 'M4 8h16v11H4zM9 8V5h6v3M4 13h16';
  if (/project|app|repo/i.test(label)) return 'M8 9l-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12';
  if (/client|customer|user|people/i.test(label))
    return 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18.5 14.5A6.5 6.5 0 0 1 21.5 20';
  return 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z';
}
