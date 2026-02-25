import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { User, AuthRequest, AuthResponse, RegisterRequest } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = environment.apiUrl;

  // Private writable signal
  private userSignal = signal<User | null>(null);

  // Public readonly signals
  readonly user = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.user());
  readonly isPremium = computed(() => this.user()?.is_premium ?? false);
  readonly isAdmin = computed(() => this.user()?.is_admin ?? false);
  readonly currentStreak = computed(() => this.user()?.current_streak ?? 0);
  readonly longestStreak = computed(() => this.user()?.longest_streak ?? 0);
  readonly totalStudyTime = computed(() => this.user()?.total_study_time ?? 0);

  constructor() {
    this.loadStoredUser();
  }

  login(credentials: AuthRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, credentials)
      .pipe(
        tap(response => {
          this.setToken(response.access_token);
          this.userSignal.set(response.user);
          this.storeUser(response.user);
        }),
        catchError(error => {
          console.error('Login error:', error);
          return throwError(() => error);
        })
      );
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, userData)
      .pipe(
        tap(response => {
          this.setToken(response.access_token);
          this.userSignal.set(response.user);
          this.storeUser(response.user);
        }),
        catchError(error => {
          console.error('Registration error:', error);
          return throwError(() => error);
        })
      );
  }

  logout(): void {
    this.userSignal.set(null);
    this.removeToken();
    this.removeStoredUser();
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  private removeToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  loadUserProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/auth/me`)
      .pipe(
        tap(user => {
          this.userSignal.set(user);
          this.storeUser(user);
        }),
        catchError(error => {
          console.error('Load user profile error:', error);
          if (error.status === 401) {
            this.logout();
          }
          return throwError(() => error);
        })
      );
  }

  updateUserData(userData: Partial<User>): void {
    const currentUser = this.userSignal();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      this.userSignal.set(updatedUser);
      this.storeUser(updatedUser);
    }
  }

  private storeUser(user: User): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('user_data', JSON.stringify(user));
    }
  }

  private loadStoredUser(): void {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user_data');
      const token = this.getToken();
      
      if (storedUser && token) {
        try {
          const user = JSON.parse(storedUser);
          this.userSignal.set(user);
        } catch (error) {
          console.error('Error parsing stored user data:', error);
          this.removeStoredUser();
        }
      }
    }
  }

  private removeStoredUser(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user_data');
    }
  }

  // Helper method to check if token exists and is valid
  hasValidToken(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    try {
      // Basic token validation - you might want to decode JWT and check expiry
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  }
}