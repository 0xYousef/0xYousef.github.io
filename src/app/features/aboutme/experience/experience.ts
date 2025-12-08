import { Component, Input } from '@angular/core';
import { Experience } from "../../../models/aboutme.model";
import { ExperienceDialog } from "../../../dialogs/experience/experience.dialog";

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [ExperienceDialog],
  templateUrl: './experience.html',
  styleUrl: './experience.css',
})
export class Experiences {
  @Input({ required: true }) experiences!: Experience[];

  selectedExperience: Experience | null = null;

  select(exp: Experience) {
    this.selectedExperience = exp;
  }

  closeDialog() {
    this.selectedExperience = null;
  }
}
