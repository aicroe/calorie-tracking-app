import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of } from 'rxjs';

import { AuthService } from '../auth-service';
import { UserService } from '../user-service';
import { User } from '../models/user';

export const userResolver: ResolveFn<User | RedirectCommand> = () => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const userService = inject(UserService);

  if (!authService.isLoggedIn()) {
    return new RedirectCommand(router.parseUrl('/enter'));
  }

  return userService.getUser().pipe(
    catchError(() => {
      authService.removeToken();
      return of(new RedirectCommand(router.parseUrl('/enter')));
    }),
  );
};
