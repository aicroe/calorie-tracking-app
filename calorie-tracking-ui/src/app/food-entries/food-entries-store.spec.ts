import { Mocked } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { patchState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';
import { asyncScheduler, of, scheduled } from 'rxjs';

import { Paginated } from '../core/models/paginated';
import {
  EnrichedFoodEntry,
  FoodEntriesByDay,
} from '../core/models/food-entry';
import { FoodEntryService } from '../core/food-entry-service';
import { FoodEntriesStore } from './food-entries-store';

describe('FoodEntriesStore', () => {
  let foodEntryService: Mocked<FoodEntryService>;

  beforeEach(() => {
    foodEntryService = {
      getFoodEntries: vi.fn(),
      getUserFoodEntries: vi.fn(),
    } as unknown as Mocked<FoodEntryService>;

    TestBed.configureTestingModule({
      providers: [
        { provide: FoodEntryService, useValue: foodEntryService },
        FoodEntriesStore,
      ],
    });
  });

  it('should define the initial state', () => {
    const store = TestBed.inject(FoodEntriesStore);

    expect(store.entries()).toBeNull();
    expect(store.entriesByDay()).toBeNull();
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
    expect(store.pagination()).toEqual({ page: 1, limit: 20 });
    expect(store.filters()).toBeDefined();
  });

  describe('updateDateRange', () => {
    it('should update the date range', () => {
      const store = TestBed.inject(FoodEntriesStore);
      const dateRange = { from: 100, to: 200 };

      store.updateDateRange(dateRange);

      expect(store.filters()).toEqual(dateRange);
    });

    it('should reset the page', () => {
      const store = TestBed.inject(FoodEntriesStore);

      patchState(unprotected(store), {
        pagination: { page: 20, limit: 20 },
      });
      store.updateDateRange({ from: 100, to: 200 });

      expect(store.pagination()).toEqual({ page: 1, limit: 20 });
    });
  });

  describe('updateFilters', () => {
    it('should update filters', () => {
      const store = TestBed.inject(FoodEntriesStore);

      patchState(unprotected(store), {
        filters: { from: 100, to: 200 },
      });
      store.updateFilters({ mealId: 'xyz' });

      expect(store.filters()).toEqual({
        from: 100,
        to: 200,
        mealId: 'xyz',
      });
    });

    it('should reset the page', () => {
      const store = TestBed.inject(FoodEntriesStore);

      patchState(unprotected(store), {
        pagination: { page: 50, limit: 20 },
      });
      store.updateFilters({ mealId: 'xyz' });

      expect(store.pagination()).toEqual({ page: 1, limit: 20 });
    });
  });

  describe('updatePage', () => {
    it('should update the current page', () => {
      const store = TestBed.inject(FoodEntriesStore);

      store.updatePage(3);

      expect(store.pagination()).toEqual({ page: 3, limit: 20 });
    });
  });

  describe('reload', () => {
    it('should reset the page', async () => {
      const store = TestBed.inject(FoodEntriesStore);

      patchState(unprotected(store), {
        pagination: { page: 100, limit: 20 },
      });
      store.reload();

      expect(store.pagination()).toEqual({ page: 1, limit: 20 });
    });
  });

  describe('loadEntries', () => {
    it('should get the food entries and save them', async () => {
      const store = TestBed.inject(FoodEntriesStore);

      const entries: Paginated<EnrichedFoodEntry> = {
        items: [
          {
            id: '123',
            calorie: 200,
            food: 'Chocolate',
            timestamp: 100,
            mealId: null,
            user: {
              id: 'xyz',
              username: 'user_1',
              name: null,
              lastName: null,
            },
          },
        ],
        totalItems: 10,
      };

      foodEntryService.getFoodEntries.mockReturnValue(of(entries));
      store.loadEntries(
        scheduled(
          [
            {
              pagination: { page: 1, limit: 10 },
              filters: { from: 0, to: 100 },
            },
          ],
          asyncScheduler,
        ),
      );

      expect(store.entries()).toBeNull();

      await expect.poll(() => store.entries()).toEqual(entries);
    });
  });

  describe('loadUserEntries', () => {
    it('should get the food entries and save them', async () => {
      const store = TestBed.inject(FoodEntriesStore);

      const entries: Paginated<FoodEntriesByDay> = {
        items: [
          {
            timestamp: 100,
            calories: 200,
            entries: [
              {
                id: '123',
                calorie: 200,
                food: 'Chocolate',
                timestamp: 100,
                mealId: null,
              },
            ],
          },
        ],
        totalItems: 10,
      };

      foodEntryService.getUserFoodEntries.mockReturnValue(
        of(entries),
      );
      store.loadUserEntries(
        scheduled(
          [
            {
              pagination: { page: 1, limit: 10 },
              filters: { from: 0, to: 100 },
            },
          ],
          asyncScheduler,
        ),
      );

      expect(store.entriesByDay()).toBeNull();

      await expect.poll(() => store.entriesByDay()).toEqual(entries);
    });
  });
});
