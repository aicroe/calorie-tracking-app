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

import { FoodEntriesAnalytics } from '../core/models/food-entry';
import { FoodEntryService } from '../core/food-entry-service';
import { ServiceError } from '../core/models/service-error';

interface ReportState {
  analytics: FoodEntriesAnalytics;
  loading: boolean;
  error: ServiceError | null;
}

const initialState: ReportState = {
  analytics: {
    entriesCount: 0,
    lastWeekEntriesCount: 0,
    topUsersCalorieAvg: [],
    topMealsCalorieAvg: [],
  },
  loading: false,
  error: null,
};

export const ReportStore = signalStore(
  withState(initialState),
  withMethods((store, entryService = inject(FoodEntryService)) => ({
    load: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true })),
        switchMap(() =>
          entryService.getEntriesAnalytics().pipe(
            tapResponse({
              next: (analytics) =>
                patchState(store, { analytics, loading: false }),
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
