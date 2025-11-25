import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    return this.http.post<any>(`${this.apiUrl}/signin`, { email, password }).pipe(
      map(response => {
        const role = this.mapAuthorityToRole(response.authorities);
        return {
          id: response.id,
          email: response.email,
          token: response.token,
          role: role
        };
      })
    );
  }

  private mapAuthorityToRole(authorities: any[]): string {
  if (!authorities || authorities.length === 0) return 'UNKNOWN';

  if (authorities.includes("ROLE_ADMIN")) return 'TEACHER';
  if (authorities.includes("ROLE_USER")) return 'STUDENT';

  return 'UNKNOWN';
  }

  saveUser(user: any) {
    sessionStorage.setItem('user', JSON.stringify(user));
  }

  getUser() {
    const user = sessionStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  getLoggedInUserEmail(): string | null {
    const userString = sessionStorage.getItem('user');
    if (userString) {
      try {
        const user = JSON.parse(userString);
        if (user && typeof user.email === 'string') {
          return user.email;
        }
      } catch (e) {
        console.error("Error parsing user from sessionStorage:", e);
        return null;
      }
    }
    return null;
  }

  getRole(): string | null {
    const user = this.getUser();
    if (!user) return null;

    if (Array.isArray(user.authorities)) {
      if (user.authorities.some((auth: any) => auth.authority === 'TEACHER')) {
        return 'TEACHER';
      } else if (user.authorities.some((auth: any) => auth.authority === 'STUDENT')) {
        return 'STUDENT';
      }
    }

    return null;
  }

  logout() {
    sessionStorage.removeItem('user');
  }

  isLoggedIn(): boolean {
    const user = this.getUser();
    return !!user.token;
  }

  decodeToken(token: string): any {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  }

  setAutoLogout(token: string) {
    const decoded = this.decodeToken(token);

    if (!decoded.exp) return;

    const expiresAt = decoded.exp * 1000;
    const now = Date.now();
    const timeout = expiresAt - now;

    if (timeout > 0) {
      setTimeout(() => {
        this.logout();
        window.location.href = '/login';
      }, timeout);
    } else {
      this.logout();
    }
  }

  getToken(): string | null {
    const user = this.getUser();
    return user ? user.token : null;
  }
}
