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

import { Meal } from '../core/models/meal';
import { ServiceError } from '../core/models/service-error';
import { MealService } from '../core/meal-service';

interface MealsState {
  meals: Meal[] | null;
  loading: boolean;
  error: ServiceError | null;
}

const initialState: MealsState = {
  meals: null,
  loading: false,
  error: null,
};

export const MealsStore = signalStore(
  withState(initialState),
  withMethods((store, mealService = inject(MealService)) => ({
    load: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true })),
        switchMap(() =>
          mealService.getMeals().pipe(
            tapResponse({
              next: (meals) =>
                patchState(store, { meals, loading: false }),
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
