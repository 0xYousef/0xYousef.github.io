import { Component, Input } from '@angular/core';
import { Volunteer } from '../../models/aboutme.model';

@Component({
  selector: 'app-volunteer-dialog',
  imports: [],
  templateUrl: './volunteer.dialog.html',
  styleUrl: './volunteer.dialog.css',
})
export class VolunteerDialog {
  @Input({required:true}) volunteer!: Volunteer;
}
