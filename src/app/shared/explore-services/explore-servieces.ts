import { Component, Input } from '@angular/core';
import { Service } from '../../models/profileinfo.model';
import { IconPipe } from '../pipes/asset.pipe';

@Component({
  selector: 'app-explore-servieces',
  imports: [IconPipe],
  templateUrl: './explore-servieces.html',
})
export class ExploreServieces {
  @Input({required:true}) services !: Service[];
}
