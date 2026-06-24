import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';

const TOKEN_KEY = 'tm_token';
const USER_KEY  = 'tm_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _token  = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private _user   = signal<AuthResponse | null>(
    JSON.parse(localStorage.getItem(USER_KEY) ?? 'null')
  );

  readonly token       = this._token.asReadonly();
  readonly currentUser = this._user.asReadonly();
  readonly isLoggedIn  = computed(() => !!this._token());

  constructor(private http: HttpClient, private router: Router) {}

  register(req: RegisterRequest) {
    return this.http.post<{ userId: string; username: string; fullName: string }>(
      `${environment.apiUrl}/auth/signup`, req
    );
  }

  login(req: LoginRequest) {
    return this.http.post<{ token: string }>(`${environment.apiUrl}/auth/login`, req).pipe(
      map(res => {
        // Decode JWT payload to extract userId (stored as "sub" claim)
        const payload = JSON.parse(atob(res.token.split('.')[1]));
        return {
          token:    res.token,
          userId:   payload.sub as string,
          username: req.username,
          fullName: req.username   // fullName not in JWT; username serves as display fallback
        } as AuthResponse;
      }),
      tap(res => this.persist(res))
    );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._token.set(null);
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  private persist(res: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res));
    this._token.set(res.token);
    this._user.set(res);
  }
}
