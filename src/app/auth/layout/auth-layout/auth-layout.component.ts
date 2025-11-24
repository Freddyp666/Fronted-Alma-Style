import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { FrontNavbarComponent } from "@store-front/components/front-navbar/front-navbar.component";

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, RouterLink ],
  templateUrl: './auth-layout.component.html',
})
export class AuthLayoutComponent {
  private router = inject(Router);

  currentUrl = signal(this.router.url);

  constructor() {
    // Imprime la URL actual en la consola
    console.log('Current URL:', this.currentUrl());
  }
}
