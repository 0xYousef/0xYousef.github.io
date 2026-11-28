import { Component, Input } from '@angular/core';
import { Certification } from "../../../models/aboutme.model";
@Component({
  selector: 'app-certifications',
  imports: [],
  standalone: true,
  templateUrl: './certifications.html',
})
export class Certifications {
  @Input({required:true}) certifications !: Certification[];

  // Placeholder rows that were hard-coded in the template.
  private readonly placeholders: Certification[] = Array.from({ length: 4 }, () => ({
    title: 'ISTQB',
    company: 'ISTQB Foundation',
    description: '',
    image: '',
    issued: '3-11-2022',
    link: '#',
  }));

  get allCertificates(): Certification[] {
    return [...this.certifications, ...this.placeholders];
  }
}
