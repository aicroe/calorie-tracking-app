import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  EnrichedFoodEntry,
  FoodEntriesAnalytics,
  FoodEntriesByDay,
  FoodEntry,
  FoodEntryFilters,
  NewFoodEntry,
  UpdateFoodEntry,
} from './models/food-entry';
import { Paginated, PaginateParams } from './models/paginated';

function buildParams(
  pagination: PaginateParams,
  filters: FoodEntryFilters | null,
): HttpParams {
  return Object.entries({ ...pagination, ...filters })
    .filter(([, value]) => value !== undefined)
    .reduce(
      (params, [filter, value]) => params.set(filter, value),
      new HttpParams(),
    );
}

@Injectable({ providedIn: 'root' })
export class FoodEntryService {
  #http = inject(HttpClient);

  getFoodEntries(
    pagination: PaginateParams,
    filters: FoodEntryFilters | null,
  ): Observable<Paginated<EnrichedFoodEntry>> {
    const url = '/api/food-entries';
    const params = buildParams(pagination, filters);

    return this.#http.get<Paginated<EnrichedFoodEntry>>(url, {
      params,
    });
  }

  getEntriesAnalytics(): Observable<FoodEntriesAnalytics> {
    const url = '/api/food-entries/analytics';

    return this.#http.get<FoodEntriesAnalytics>(url);
  }

  getEntry(entryId: string): Observable<FoodEntry> {
    const url = `/api/food-entries/${entryId}`;

    return this.#http.get<FoodEntry>(url);
  }

  addEntry(entry: NewFoodEntry): Observable<FoodEntry> {
    const url = `/api/food-entries`;

    return this.#http.post<FoodEntry>(url, entry);
  }

  updateEntry(
    entryId: string,
    entry: UpdateFoodEntry,
  ): Observable<FoodEntry> {
    const url = `/api/food-entries/${entryId}`;

    return this.#http.patch<FoodEntry>(url, entry);
  }

  deleteEntry(entryId: string): Observable<void> {
    const url = `/api/food-entries/${entryId}`;

    return this.#http.delete<void>(url);
  }

  getUserFoodEntries(
    pagination: PaginateParams,
    filters: FoodEntryFilters | null,
  ): Observable<Paginated<FoodEntriesByDay>> {
    const url = '/api/user/food-entries';
    const params = buildParams(pagination, filters);

    return this.#http.get<Paginated<FoodEntriesByDay>>(url, {
      params,
    });
  }

  addUserEntry(entry: NewFoodEntry): Observable<FoodEntry> {
    const url = `/api/user/food-entries`;

    return this.#http.post<FoodEntry>(url, entry);
  }

  deleteUserEntry(entryId: string): Observable<void> {
    const url = `/api/user/food-entries/${entryId}`;

    return this.#http.delete<void>(url);
  }
}
