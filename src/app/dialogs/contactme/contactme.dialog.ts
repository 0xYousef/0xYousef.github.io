import { Component, Input } from '@angular/core';
import { ShadowLayout } from "../../shared/shadow-layout/shadow-layout";

@Component({
  selector: 'app-contactme-dialog',
  imports: [ShadowLayout],
  templateUrl: './contactme.dialog.html',
  styleUrl: './contactme.dialog.css',
})
export class ContactmeDialog {
  @Input({required:true}) status !: boolean;
}
