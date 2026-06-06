import { inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpStatusCode,
} from '@angular/common/http';
import { tap } from 'rxjs';

import { AuthService } from '../auth-service';
import { ToastService } from '../toasts-service';
import { ServiceError } from '../models/service-error';

export const errorHandlerInterceptor: HttpInterceptorFn = (
  req,
  next,
) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const toastService = inject(ToastService);

  return next(req).pipe(
    tap({
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse) {
          const errorBody = error.error as ServiceError | undefined;
          const message = errorBody?.error ?? error.message;

          toastService.error(message);

          if (error.status === HttpStatusCode.Unauthorized) {
            authService.removeToken();
            router.navigateByUrl('/enter');
          }
        }
      },
    }),
  );
};
