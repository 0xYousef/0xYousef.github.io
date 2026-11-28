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

  readonly specialties = ['Backend Development', 'Software Testing', 'Full-Stack'];
  readonly tagline =
    'I design scalable systems, build clean APIs, and automate testing so products ship fast and stay reliable.';

  readonly stats = [
    // `icon` is SVG path data on a 24x24 grid.
    { value: '1+', label: 'Experiences', icon: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16' },
    { value: '6+', label: 'Projects', icon: 'M8 9l-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12' },
    { value: '10+', label: 'Clients', icon: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18.5 14.5A6.5 6.5 0 0 1 21.5 20'},
  ];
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
