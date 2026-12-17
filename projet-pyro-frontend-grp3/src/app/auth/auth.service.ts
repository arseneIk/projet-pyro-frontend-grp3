import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, Observable, of, tap } from 'rxjs';
import { API_BASE_URL } from '../api/pyro-api';

export interface LoginRequest {
  email: string;
  password: string;
  totpCode?: string;
}

export interface AuthResponse {
  accessToken?: string;
  token?: string;
  refreshToken?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly tokenKey = 'pyrogest.accessToken';

  readonly accessToken = signal(this.readStoredToken());
  readonly email = signal(this.readStoredEmail());

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/login`, credentials).pipe(
      tap(response => {
        const token = response.accessToken ?? response.token;
        const storage = this.storage();
        if (token && storage) {
          storage.setItem(this.tokenKey, token);
          storage.setItem('pyrogest.email', credentials.email);
          this.accessToken.set(token);
          this.email.set(credentials.email);
        }
      }),
    );
  }

  register(credentials: Pick<LoginRequest, 'email' | 'password'>): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/auth/register`, credentials);
  }

  logout(): Observable<void> {
    const request = this.accessToken()
      ? this.http.post<void>(`${this.baseUrl}/auth/logout`, {})
      : of(void 0);

    return request.pipe(
      catchError(() => of(void 0)),
      tap(() => this.clearSession()),
    );
  }

  private readStoredToken(): string | null {
    return this.storage()?.getItem(this.tokenKey) ?? null;
  }

  private readStoredEmail(): string {
    return this.storage()?.getItem('pyrogest.email') ?? '';
  }

  private storage(): Storage | null {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  }

  private clearSession(): void {
    this.storage()?.removeItem(this.tokenKey);
    this.storage()?.removeItem('pyrogest.email');
    this.accessToken.set(null);
    this.email.set('');
  }
}