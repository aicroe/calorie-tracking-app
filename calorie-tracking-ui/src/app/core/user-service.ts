import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { User } from './models/user';

@Injectable({ providedIn: 'root' })
export class UserService {
  #http = inject(HttpClient);

  getUser(): Observable<User> {
    const url = '/api/user';

    return this.#http.get<User>(url);
  }

  getUsers(): Observable<User[]> {
    const url = '/api/users';

    return this.#http.get<User[]>(url);
  }
}
