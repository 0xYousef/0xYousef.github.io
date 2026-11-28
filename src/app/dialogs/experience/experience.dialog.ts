import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Experience } from '../../models/aboutme.model';
import { ShadowLayout } from '../../shared/shadow-layout/shadow-layout';
import { ImagePipe } from '../../shared/pipes/asset.pipe';

@Component({
  selector: 'app-experience-dialog',
  standalone: true,
  imports: [ShadowLayout, ImagePipe],
  templateUrl: './experience.dialog.html',
})
export class ExperienceDialog {
  @Input() details: Experience | null = null;
  @Output() close = new EventEmitter<void>();

  closeDialog() {
    this.close.emit();
  }
}
