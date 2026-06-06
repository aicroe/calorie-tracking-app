import { inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  patchState,
  signalStore,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { pipe, switchMap, tap } from 'rxjs';

import { ServiceError } from '../core/models/service-error';
import { User } from '../core/models/user';
import { UserService } from '../core/user-service';

interface UsersState {
  users: User[] | null;
  loading: boolean;
  error: ServiceError | null;
}

const initialState: UsersState = {
  users: null,
  loading: false,
  error: null,
};

export const UsersStore = signalStore(
  withState(initialState),
  withMethods((store, userService = inject(UserService)) => ({
    load: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true })),
        switchMap(() =>
          userService.getUsers().pipe(
            tapResponse({
              next: (users) =>
                patchState(store, { users, loading: false }),
              error: (error: HttpErrorResponse) =>
                patchState(store, {
                  error: error.error ?? error,
                  loading: false,
                }),
            }),
          ),
        ),
      ),
    ),
  })),
);
