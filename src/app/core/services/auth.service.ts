import { Injectable, PLATFORM_ID, afterNextRender, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from '../api';
import { AuthResponse, MessageResponse, TokenPayload } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private authUrl = API_URL + '/v1/auth';
  private usersUrl = API_URL + '/v1/users';
  private http = inject(HttpClient);
  private router = inject(Router);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  token = signal<string | null>(null);
  userName = signal<string | null>(null);
  isLoggedIn = computed(() => !!this.token());

  constructor() {
    afterNextRender(() => {
      this.token.set(this.getStoredToken());
      this.userName.set(localStorage.getItem('userName'));
    });
  }

  getStoredToken() {
    return this.isBrowser ? localStorage.getItem('token') : null;
  }

  login(data: { email: string; password: string }) {
    return this.http.post<AuthResponse>(this.authUrl + '/signin', data).pipe(tap((res) => this.saveSession(res)));
  }

  register(data: { name: string; email: string; password: string; rePassword: string; phone: string }) {
    return this.http.post<AuthResponse>(this.authUrl + '/signup', data).pipe(tap((res) => this.saveSession(res)));
  }

  forgotPassword(email: string) {
    return this.http.post<MessageResponse>(this.authUrl + '/forgotPasswords', { email });
  }

  verifyResetCode(resetCode: string) {
    return this.http.post<MessageResponse>(this.authUrl + '/verifyResetCode', { resetCode });
  }

  resetPassword(email: string, newPassword: string) {
    return this.http.put<MessageResponse>(this.authUrl + '/resetPassword', { email, newPassword });
  }

  changePassword(data: { currentPassword: string; password: string; rePassword: string }) {
    return this.http
      .put<AuthResponse>(this.usersUrl + '/changeMyPassword', data)
      .pipe(tap((res) => this.saveSession(res)));
  }

  updateProfile(data: { name: string; email: string; phone: string }) {
    return this.http.put<AuthResponse>(this.usersUrl + '/updateMe/', data);
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
    }
    this.token.set(null);
    this.userName.set(null);
    this.router.navigate(['/login']);
  }

  getUserId() {
    return this.isBrowser ? localStorage.getItem('userId') : null;
  }

  private saveSession(res: AuthResponse) {
    if (!res || !res.token) {
      return;
    }
    if (this.isBrowser) {
      localStorage.setItem('token', res.token);
    }
    const payload = this.decodeToken(res.token);
    if (this.isBrowser && payload && payload.id) {
      localStorage.setItem('userId', payload.id);
    }
    const name = res.user?.name || payload?.name || '';
    if (this.isBrowser) {
      localStorage.setItem('userName', name);
    }
    this.token.set(res.token);
    this.userName.set(name);
  }

  private decodeToken(token: string): TokenPayload | null {
    try {
      const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(part)) as TokenPayload;
    } catch {
      return null;
    }
  }
}
