import { Component, Input } from '@angular/core';
import { Service } from '../../models/profileinfo.model';
import { ImagePipe } from '../pipes/asset.pipe';

@Component({
  selector: 'app-explore-servieces',
  imports: [ImagePipe],
  templateUrl: './explore-servieces.html',
})
export class ExploreServieces {
  items: Service[] = [];

  /** Sorted by MongoDB `order`; services without one go last. */
  @Input({ required: true }) set services(list: Service[]) {
    this.items = [...(list ?? [])].sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
  }
}
