import { Component, EventEmitter, Output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { openMail } from '../../utils/open_mail.util';

@Component({
  selector: 'app-header',
  imports: [RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
menuOpen = false;

  hiring(): void {
    openMail()
    alert('Thanks for your interest!');

  }
  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }
}
