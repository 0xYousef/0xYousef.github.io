import { Component, Input, Output, EventEmitter } from '@angular/core';
import { PageLayout } from "../page-layout/page-layout";

@Component({
  selector: 'app-shadow-layout',
  standalone: true,
  imports: [PageLayout],
  templateUrl: './shadow-layout.html',
  styleUrl: './shadow-layout.css',
})
export class ShadowLayout {

  @Input() dialogData: any = null;
  @Output() close = new EventEmitter<void>();

  get isDisabled() {
    return this.dialogData != null;
  }

  closeDialog() {
    this.close.emit();
  }
}
