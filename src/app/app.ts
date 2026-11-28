import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from "./features/header/header";
import { Footer } from "./features/footer/footer";
import { SiteSearch } from "./shared/site-search/site-search";
import { Dock } from "./shared/dock/dock";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, SiteSearch, Dock],
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Yousef Mohamed - Portfolio');
}
