import { Component, Input } from '@angular/core';
import { Education } from '../../../models/aboutme.model';
import { ImagePipe } from '../../../shared/pipes/asset.pipe';

@Component({
  selector: 'app-education',
  imports: [ImagePipe],
  templateUrl: './education.html',
})
export class EducationComponent {
  @Input({required:true}) education!: Education;
}
