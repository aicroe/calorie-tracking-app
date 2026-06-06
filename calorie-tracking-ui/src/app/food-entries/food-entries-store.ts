import { inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  patchState,
  signalStore,
  withMethods,
  withState,
} from '@ngrx/signals';
import { tapResponse } from '@ngrx/operators';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';

import {
  EnrichedFoodEntry,
  FoodEntriesByDay,
  FoodEntryFilters,
} from '../core/models/food-entry';
import { ServiceError } from '../core/models/service-error';
import { FoodEntryService } from '../core/food-entry-service';
import { Paginated, PaginateParams } from '../core/models/paginated';

interface FoodEntriesState {
  entries: Paginated<EnrichedFoodEntry> | null;
  entriesByDay: Paginated<FoodEntriesByDay> | null;
  loading: boolean;
  error: ServiceError | null;
  pagination: PaginateParams;
  filters: FoodEntryFilters;
}

const rangeGapMs = 6.048e8; // 7 days
const today = Date.now();
const from = new Date(today - rangeGapMs).setHours(0, 0, 0, 0);
const to = new Date(today).setHours(23, 59, 59, 999);

const initialState: FoodEntriesState = {
  entries: null,
  entriesByDay: null,
  loading: false,
  error: null,
  pagination: { page: 1, limit: 20 },
  filters: { from, to },
};

export const FoodEntriesStore = signalStore(
  withState(initialState),
  withMethods(
    (store, foodEntryService = inject(FoodEntryService)) => ({
      updateDateRange: ({
        from,
        to,
      }: {
        from: number;
        to: number;
      }) => {
        patchState(store, (state) => ({
          ...state,
          filters: { ...state.filters, from, to },
          pagination: { ...state.pagination, page: 1 },
        }));
      },

      updateFilters: (filters: Partial<FoodEntryFilters>) => {
        patchState(store, (state) => ({
          ...state,
          filters: { ...state.filters, ...filters },
          pagination: { ...state.pagination, page: 1 },
        }));
      },

      updatePage: (page: number) => {
        patchState(store, (state) => ({
          ...state,
          pagination: { ...state.pagination, page },
        }));
      },

      reload: () => {
        patchState(store, (state) => ({
          ...state,
          pagination: { ...state.pagination, page: 1 },
        }));
      },

      loadEntries: rxMethod<{
        pagination: PaginateParams;
        filters: FoodEntryFilters | null;
      }>(
        pipe(
          tap(() => patchState(store, { loading: true })),
          switchMap(({ pagination, filters }) =>
            foodEntryService.getFoodEntries(pagination, filters).pipe(
              tapResponse({
                next: (entries) =>
                  patchState(store, { entries, loading: false }),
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

      loadUserEntries: rxMethod<{
        pagination: PaginateParams;
        filters: FoodEntryFilters | null;
      }>(
        pipe(
          tap(() => patchState(store, { loading: true })),
          switchMap(({ pagination, filters }) =>
            foodEntryService
              .getUserFoodEntries(pagination, filters)
              .pipe(
                tapResponse({
                  next: (entriesByDay) =>
                    patchState(store, {
                      entriesByDay,
                      loading: false,
                    }),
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
    }),
  ),
);
