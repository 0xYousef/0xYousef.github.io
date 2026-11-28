import { Component, inject, OnInit } from '@angular/core';
import { Social, UserInfo } from '../../../models/profileinfo.model';
import { Accounts } from '../../../shared/accounts/accounts';
import { MetaService } from '../../../services/meta.service';
import { ImagePipe } from '../../../shared/pipes/asset.pipe';
import { HEADSHOT_TRANSFORM } from '../../../utils/read-assets.util';

@Component({
  selector: 'app-profile',
  imports: [Accounts, ImagePipe],
  standalone: true,
  templateUrl: './profile.html',
})
export class Profile implements OnInit {


  private meta = inject(MetaService)
  user !: UserInfo
  accounts !: Social[];

  protected readonly headshot = HEADSHOT_TRANSFORM;
  personalInfo: { label: string; value: string }[] = [];

  ngOnInit(): void {
    this.user = this.meta.personalInformation;
    this.accounts = this.meta.accounts;
    this.personalInfo = [
      { label: 'Email', value: this.user.email },
      { label: 'Phone', value: this.user.phone },
      { label: 'Location', value: this.user.address },
    ];
  }


}
