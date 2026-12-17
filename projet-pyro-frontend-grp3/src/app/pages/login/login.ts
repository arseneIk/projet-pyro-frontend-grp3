import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { errorMessage } from '../../api/pyro-api';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  templateUrl: './login.html',
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly registerMode = signal(false);
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly totpCode = signal('');
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');

  protected toggleMode(): void {
    this.registerMode.update(value => !value);
    this.error.set('');
    this.success.set('');
  }

  protected submit(): void {
    this.error.set('');
    this.success.set('');
    if (!this.email().trim() || !this.password()) {
      this.error.set('Renseignez votre adresse e-mail et votre mot de passe.');
      return;
    }
    this.loading.set(true);

    if (this.registerMode()) {
      this.auth.register({ email: this.email().trim(), password: this.password() }).subscribe({
        next: () => {
          this.loading.set(false);
          this.registerMode.set(false);
          this.password.set('');
          this.success.set('Compte créé. Connectez-vous pour accéder à votre espace.');
        },
        error: error => {
          this.loading.set(false);
          this.error.set(errorMessage(error));
        },
      });
      return;
    }

    const credentials = { email: this.email().trim(), password: this.password(), ...(this.totpCode() ? { totpCode: this.totpCode() } : {}) };
    this.auth.login(credentials).subscribe({
      next: response => {
        this.loading.set(false);
        if (!response.accessToken && !response.token) {
          this.error.set('La réponse de connexion ne contient pas de jeton d’accès.');
          return;
        }
        void this.router.navigateByUrl('/');
      },
      error: error => {
        this.loading.set(false);
        this.error.set(errorMessage(error));
      },
    });
  }
}