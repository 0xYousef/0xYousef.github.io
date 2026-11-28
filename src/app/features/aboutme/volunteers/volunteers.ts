import { Component, Input } from '@angular/core';
import { Volunteer } from '../../../models/aboutme.model';
import { ImagePipe } from '../../../shared/pipes/asset.pipe';

@Component({
  selector: 'app-volunteers',
  imports: [ImagePipe],
  standalone: true,
  templateUrl: './volunteers.html',
})
export class Volunteers {
  @Input({required:true})volunteers!: Volunteer[]

  selectedVolunteer: any = null;

  showDetails(volunteer: any) {
    this.selectedVolunteer = volunteer;
  }

  closePopup() {
    this.selectedVolunteer = null;
  }
}
