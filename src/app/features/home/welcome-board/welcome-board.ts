import { Component, inject } from '@angular/core';
import { Social, UserInfo } from '../../../models/profileinfo.model';
import { Accounts } from '../../../shared/accounts/accounts';
import { MetaService } from '../../../services/meta.service';
import { openMail } from '../../../utils/open_mail.util';
import { ImagePipe } from '../../../shared/pipes/asset.pipe';

@Component({
  selector: 'app-welcome-board',
  imports: [Accounts, ImagePipe],
  templateUrl: './welcome-board.html',
})
export class WelcomeBoard {
  readonly specialties = ['Backend Development', 'Software Testing', 'Full-Stack'];
  readonly tagline =
    'I design scalable systems, build clean APIs, and automate testing so products ship fast and stay reliable.';

  readonly stats = [
    { value: '1+', label: 'Experiences' },
    { value: '6+', label: 'Projects' },
    { value: '10+', label: 'Clients' },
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
