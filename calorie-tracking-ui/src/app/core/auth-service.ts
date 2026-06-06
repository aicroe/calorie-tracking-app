import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  #http = inject(HttpClient);
  #storage: Storage = window.sessionStorage;

  requestToken(body: {
    username: string;
  }): Observable<{ token: string }> {
    const url = '/api/auth/token';
    return this.#http
      .post<{ token: string }>(url, body)
      .pipe(
        tap(({ token }) => this.#storage.setItem('token', token)),
      );
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  getToken(): string | null {
    return this.#storage.getItem('token');
  }

  removeToken(): void {
    this.#storage.removeItem('token');
  }
}
