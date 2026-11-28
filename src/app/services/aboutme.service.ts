import { Injectable, inject } from '@angular/core';
import { Experience, Education, Skill, Certification, Volunteer } from '../models/aboutme.model';
import { PortfolioStore } from './portfolio-store.service';

@Injectable({
  providedIn: 'root',
})
export class AboutService {
  private readonly store = inject(PortfolioStore);

  get getExperience(): Experience[] {
    return this.store.data.experiences;
  }

  get getEducation(): Education {
    return this.store.data.education;
  }

  get getSkills(): Skill[] {
    return this.store.data.skills;
  }

  get getcertifactes(): Certification[] {
    return this.store.data.certificates;
  }

  get getVolunteers(): Volunteer[] {
    return this.store.data.volunteers;
  }
}
