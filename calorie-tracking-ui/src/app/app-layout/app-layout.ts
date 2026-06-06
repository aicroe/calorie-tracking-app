import { Component, effect, inject, input } from '@angular/core';
import {
  RouterLink,
  RouterOutlet,
  RouterLinkActive,
  Router,
} from '@angular/router';

import { User } from '../core/models/user';
import { UserStore } from '../core/user-store';
import { AuthService } from '../core/auth-service';
import { FullNamePipe } from '../shared/full-name/full-name-pipe';

@Component({
  selector: 'app-app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FullNamePipe],
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.scss',
  providers: [UserStore],
})
export class AppLayout {
  #authService = inject(AuthService);
  #router = inject(Router);
  #userStore = inject(UserStore);

  defaultLocation = this.#userStore.defaultLocation;
  user = input.required<User>();

  constructor() {
    effect(() => this.#userStore.setUser(this.user()));
  }

  logOut(): void {
    this.#authService.removeToken();
    this.#router.navigateByUrl('/enter');
  }
}
