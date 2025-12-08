import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Experience } from '../../models/aboutme.model';
import { ShadowLayout } from '../../shared/shadow-layout/shadow-layout';

@Component({
  selector: 'app-experience-dialog',
  standalone: true,
  imports:[ ShadowLayout ],
  templateUrl: './experience.dialog.html',
  styleUrls: ['./experience.dialog.css'],
})
export class ExperienceDialog {
  @Input() details: Experience | null = null;
  @Output() close = new EventEmitter<void>();

  closeDialog() {
    this.close.emit();
  }
}
