import { Component, Input } from '@angular/core';
import { Service } from '../../models/profileinfo.model';
import { ImagePipe } from '../pipes/asset.pipe';

@Component({
  selector: 'app-explore-servieces',
  imports: [ImagePipe],
  templateUrl: './explore-servieces.html',
})
export class ExploreServieces {
  @Input({required:true}) services !: Service[];
}
