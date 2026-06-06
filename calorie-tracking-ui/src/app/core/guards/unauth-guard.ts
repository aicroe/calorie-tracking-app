import { inject } from '@angular/core';
import {
  CanActivateFn,
  RedirectCommand,
  Router,
} from '@angular/router';

import { AuthService } from '../auth-service';

export const unauthGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(AuthService);

  if (authService.isLoggedIn()) {
    return new RedirectCommand(router.parseUrl('/food-entries'));
  } else {
    return true;
  }
};
