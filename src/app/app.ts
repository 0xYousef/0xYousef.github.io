import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from "./features/header/header";
import { Footer } from "./features/footer/footer";
import { SiteSearch } from "./shared/site-search/site-search";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, SiteSearch],
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Yousef Mohamed - Portfolio');
}
