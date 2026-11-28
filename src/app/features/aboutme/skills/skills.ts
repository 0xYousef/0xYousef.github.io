import { Component, Input } from '@angular/core';
import { Skill } from '../../../models/aboutme.model';
import { ImagePipe } from '../../../shared/pipes/asset.pipe';

@Component({
  selector: 'app-skills',
  imports: [ImagePipe],
  standalone: true,
  templateUrl: './skills.html',
})
export class Skills {
  @Input({required:true}) skills!: Skill[];

  get sliderIcons(): Skill[] {
    return this.skills ? this.skills.concat(this.skills) : [];
  }
}
