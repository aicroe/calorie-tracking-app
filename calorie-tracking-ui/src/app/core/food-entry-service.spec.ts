import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { FoodEntryService } from './food-entry-service';
import { NewFoodEntry } from './models/food-entry';

describe('FoodEntryService', () => {
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  describe('getFoodEntries', () => {
    const pagination = { page: 1, limit: 10 };

    it('should get the food-entries', () => {
      const service = TestBed.inject(FoodEntryService);

      service.getFoodEntries(pagination, null).subscribe();

      httpTesting.expectOne({
        method: 'GET',
        url: '/api/food-entries?page=1&limit=10',
      });
    });

    it('should build the filters', () => {
      const service = TestBed.inject(FoodEntryService);
      const filters = { from: 100, to: 200, mealId: '123' };
      service.getFoodEntries(pagination, filters).subscribe();

      httpTesting.expectOne({
        method: 'GET',
        url: '/api/food-entries?page=1&limit=10&from=100&to=200&mealId=123',
      });
    });
  });

  describe('getEntriesAnalytics', () => {
    it('should get food entries analytics', () => {
      const service = TestBed.inject(FoodEntryService);

      service.getEntriesAnalytics().subscribe();

      httpTesting.expectOne({
        method: 'GET',
        url: '/api/food-entries/analytics',
      });
    });
  });

  describe('getEntry', () => {
    const testEntryId = 'test-entry-id';

    it('should get a single food entry by ID', () => {
      const service = TestBed.inject(FoodEntryService);

      service.getEntry(testEntryId).subscribe();

      httpTesting.expectOne({
        method: 'GET',
        url: `/api/food-entries/${testEntryId}`,
      });
    });
  });

  describe('addEntry', () => {
    it('should add a new food entry', () => {
      const service = TestBed.inject(FoodEntryService);

      service.addEntry({} as NewFoodEntry).subscribe();

      httpTesting.expectOne({
        method: 'POST',
        url: '/api/food-entries',
      });
    });
  });

  describe('updateEntry', () => {
    const testEntryId = 'test-update-id';

    it('should update an existing food entry', () => {
      const service = TestBed.inject(FoodEntryService);

      service.updateEntry(testEntryId, {}).subscribe();

      httpTesting.expectOne({
        method: 'PATCH',
        url: `/api/food-entries/${testEntryId}`,
      });
    });
  });

  describe('deleteEntry', () => {
    const testEntryId = 'test-delete-id';

    it('should delete a food entry', () => {
      const service = TestBed.inject(FoodEntryService);

      service.deleteEntry(testEntryId).subscribe();

      httpTesting.expectOne({
        method: 'DELETE',
        url: '/api/food-entries/test-delete-id',
      });
    });
  });

  describe('getUserFoodEntries', () => {
    const pagination = { page: 1, limit: 10 };

    it('should get user food entries with no filters', () => {
      const service = TestBed.inject(FoodEntryService);

      service.getUserFoodEntries(pagination, null).subscribe();

      httpTesting.expectOne({
        method: 'GET',
        url: '/api/user/food-entries?page=1&limit=10',
      });
    });

    it('should get user food entries with filters', () => {
      const service = TestBed.inject(FoodEntryService);
      const filters = { from: 100, to: 200, mealId: 'xyz' };

      service.getUserFoodEntries(pagination, filters).subscribe();

      httpTesting.expectOne({
        method: 'GET',
        url: '/api/user/food-entries?page=1&limit=10&from=100&to=200&mealId=xyz',
      });
    });
  });

  describe('addUserEntry', () => {
    it('should add a user food entry', () => {
      const service = TestBed.inject(FoodEntryService);

      service.addUserEntry({} as NewFoodEntry).subscribe();

      httpTesting.expectOne({
        method: 'POST',
        url: '/api/user/food-entries',
      });
    });
  });

  describe('deleteUserEntry', () => {
    const testEntryId = 'test-user-id';

    it('should delete a user food entry', () => {
      const service = TestBed.inject(FoodEntryService);

      service.deleteUserEntry(testEntryId).subscribe();

      httpTesting.expectOne({
        method: 'DELETE',
        url: `/api/user/food-entries/${testEntryId}`,
      });
    });
  });
});
