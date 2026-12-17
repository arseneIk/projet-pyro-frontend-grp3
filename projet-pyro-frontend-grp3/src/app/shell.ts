import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './auth/auth.service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  templateUrl: './shell.html',
})
export class App {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly isLoginPage = signal(this.router.url.startsWith('/login'));
  protected readonly userLabel = computed(() => this.auth.email() || 'Espace de travail');

  protected readonly navigation = [
    { path: '/', label: 'Accueil', exact: true },
    { path: '/shows', label: 'Spectacles', exact: false },
    { path: '/products', label: 'Produits', exact: false },
    { path: '/sounds', label: 'Sons', exact: false },
    { path: '/trucks', label: 'Camions', exact: false },
  ];

  constructor() {
    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe(event => {
      this.isLoginPage.set(event.urlAfterRedirects.startsWith('/login'));
    });
  }

  protected logout(): void {
    this.auth.logout().subscribe(() => void this.router.navigateByUrl('/login'));
  }
}