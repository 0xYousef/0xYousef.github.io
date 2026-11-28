import { Component, Input } from '@angular/core';
import { Social } from '../../models/profileinfo.model';
import { ImagePipe } from '../pipes/asset.pipe';

@Component({
  selector: 'app-accounts',
  imports: [ImagePipe],
  standalone: true,
  templateUrl: './accounts.html',
})
export class Accounts {
  @Input({required:true}) accounts !: Social[];
}
