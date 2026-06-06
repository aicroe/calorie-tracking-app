import { patchState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Mocked } from 'vitest';
import { of } from 'rxjs';

import { FoodEntries } from './food-entries';
import { FoodEntriesStore } from './food-entries-store';
import { FoodEntryService } from '../core/food-entry-service';
import { MealService } from '../core/meal-service';
import { ToastService } from '../core/toasts-service';
import { UserStore } from '../core/user-store';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {
  FoodEntry,
  NewFoodEntry,
  UpdateFoodEntry,
} from '../core/models/food-entry';

describe('FoodEntries', () => {
  let fixture: ComponentFixture<FoodEntries>;
  let component: FoodEntries;
  let store: InstanceType<typeof FoodEntriesStore>;
  let foodEntryService: Mocked<FoodEntryService>;
  let mealService: Mocked<MealService>;
  let toastService: Mocked<ToastService>;
  let userStore: Mocked<InstanceType<typeof UserStore>>;
  let ngbModal: Mocked<NgbModal>;

  beforeEach(async () => {
    foodEntryService = {
      getFoodEntries: vi
        .fn()
        .mockReturnValue(of({ items: [], totalItems: 0 })),
      getUserFoodEntries: vi
        .fn()
        .mockReturnValue(of({ items: [], totalItems: 0 })),
      getEntry: vi.fn().mockReturnValue(of({} as FoodEntry)),
      addEntry: vi.fn().mockReturnValue(of({} as FoodEntry)),
      addUserEntry: vi.fn().mockReturnValue(of({} as FoodEntry)),
      updateEntry: vi.fn().mockReturnValue(of({} as FoodEntry)),
      deleteEntry: vi.fn().mockReturnValue(of(void 0)),
      deleteUserEntry: vi.fn().mockReturnValue(of(void 0)),
    } as unknown as Mocked<FoodEntryService>;

    mealService = {
      getMeals: vi.fn().mockReturnValue(of([])),
    } as unknown as Mocked<MealService>;

    toastService = {
      success: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
      show: vi.fn(),
      remove: vi.fn(),
      clear: vi.fn(),
    } as unknown as Mocked<ToastService>;

    userStore = {
      role: vi.fn().mockReturnValue('user'),
      calorieLimit: vi.fn().mockReturnValue(200),
    } as unknown as Mocked<InstanceType<typeof UserStore>>;

    ngbModal = {
      open: vi.fn().mockReturnValue({
        close: vi.fn(),
        result: Promise.resolve(),
      }),
    } as unknown as Mocked<NgbModal>;

    await TestBed.configureTestingModule({
      imports: [FoodEntries],
      providers: [
        { provide: FoodEntryService, useValue: foodEntryService },
        { provide: MealService, useValue: mealService },
        { provide: ToastService, useValue: toastService },
        { provide: UserStore, useValue: userStore },
        { provide: NgbModal, useValue: ngbModal },
      ],
    }).compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(FoodEntries);
    component = fixture.componentInstance;
    store = fixture.componentRef.injector.get(FoodEntriesStore);
    fixture.detectChanges();
  }

  it('should create the component', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  it('should load meals and user entries when the current role is user', () => {
    createComponent();

    expect(mealService.getMeals).toHaveBeenCalled();
    expect(foodEntryService.getUserFoodEntries).toHaveBeenCalled();
    expect(foodEntryService.getFoodEntries).not.toHaveBeenCalled();
  });

  it('should load meals and entries when the current role is admin', () => {
    userStore.role.mockReturnValue('admin');

    createComponent();

    expect(mealService.getMeals).toHaveBeenCalled();
    expect(foodEntryService.getFoodEntries).toHaveBeenCalled();
    expect(
      foodEntryService.getUserFoodEntries,
    ).not.toHaveBeenCalled();
  });

  it('should render the add entry button and no results message for a user', () => {
    createComponent();

    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelector('button.btn-outline-primary')
        ?.textContent,
    ).toContain('Add Food Entry');
    expect(element.textContent).toContain('No entries found.');
  });

  it('should render user day entries and pagination when total exceeds the page size', () => {
    createComponent();

    patchState(unprotected(store), {
      entriesByDay: {
        totalItems: 25,
        items: [
          {
            timestamp: 1672502400000,
            calories: 120,
            entries: [
              {
                id: 'user-row-1',
                food: 'Oatmeal',
                calorie: 120,
                timestamp: 1672502400000,
                mealId: null,
              },
            ],
          },
        ],
      },
    });

    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Oatmeal');
    expect(element.querySelector('ngb-pagination')).toBeTruthy();
  });

  it('should show the calorie limit warning for a day above the user limit', () => {
    userStore.calorieLimit.mockReturnValue(100);
    createComponent();

    patchState(unprotected(store), {
      entriesByDay: {
        totalItems: 1,
        items: [
          {
            timestamp: 1672502400000,
            calories: 150,
            entries: [
              {
                id: 'user-row-1',
                food: 'Oatmeal',
                calorie: 150,
                timestamp: 1672502400000,
                mealId: null,
              },
            ],
          },
        ],
      },
    });

    fixture.detectChanges();

    const warningIcon = fixture.nativeElement.querySelector(
      'i.bi-exclamation-triangle',
    );

    expect(warningIcon).toBeTruthy();
    expect(warningIcon?.getAttribute('title')).toContain(
      'Day calories exceeded',
    );
  });

  it('should render a table row with user and food columns for admin entries', () => {
    userStore.role.mockReturnValue('admin');
    createComponent();

    patchState(unprotected(store), {
      entries: {
        totalItems: 1,
        items: [
          {
            id: 'row-1',
            food: 'Cookies',
            calorie: 300,
            timestamp: 1672502400000,
            mealId: null,
            user: {
              id: 'u1',
              username: 'john.doe',
              name: 'John',
              lastName: 'Doe',
            },
          },
        ],
      },
    });

    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const rowText =
      element.querySelector('tbody tr')?.textContent || '';

    expect(rowText).toContain('Cookies');
    expect(rowText).toContain('John Doe');
    expect(
      element.querySelector('th[scope="col"]')?.textContent,
    ).toContain('Date');
  });

  it('should delegate updateDateRange to the entries store', () => {
    createComponent();
    const spy = vi.spyOn(store, 'updateDateRange');
    const dateRange = { from: 100, to: 200 };

    component.updateDateRange(dateRange);

    expect(spy).toHaveBeenCalledWith(dateRange);
  });

  it('should delegate updateFilters to the entries store', () => {
    createComponent();
    const spy = vi.spyOn(store, 'updateFilters');
    const filters = { mealId: 'meal-1' };

    component.updateFilters(filters);

    expect(spy).toHaveBeenCalledWith(filters);
  });

  it('should delegate updatePage to the entries store', () => {
    createComponent();
    const spy = vi.spyOn(store, 'updatePage');

    component.updatePage(3);

    expect(spy).toHaveBeenCalledWith(3);
  });

  it('should add a new user entry, close the modal, show a toast and reload the store', () => {
    createComponent();
    const reloadSpy = vi.spyOn(store, 'reload');
    const modal = component.entryModal();
    const closeSpy = vi.spyOn(modal, 'close');
    const entry: NewFoodEntry = {
      food: 'Salad',
      calorie: 220,
      timestamp: Date.now(),
      mealId: null,
    };

    component.addNewEntry(entry);

    expect(foodEntryService.addUserEntry).toHaveBeenCalledWith(entry);
    expect(closeSpy).toHaveBeenCalled();
    expect(toastService.success).toHaveBeenCalledWith(
      'Food entry added',
    );
    expect(reloadSpy).toHaveBeenCalled();
    expect(modal.saving()).toBe(false);
  });

  it('should open the edit modal with the entry returned by the service', () => {
    createComponent();

    const entry: FoodEntry = {
      id: 'abc',
      food: 'Pasta',
      calorie: 450,
      timestamp: Date.now(),
      mealId: null,
    };

    foodEntryService.getEntry.mockReturnValue(of(entry));
    const modal = component.entryModal();
    const openSpy = vi.spyOn(modal, 'open');

    component.openEditEntry('abc');

    expect(foodEntryService.getEntry).toHaveBeenCalledWith('abc');
    expect(openSpy).toHaveBeenCalledWith({ editingEntry: entry });
  });

  it('should edit an entry, close the modal, show a toast and reload the store', () => {
    createComponent();
    const reloadSpy = vi.spyOn(store, 'reload');
    const modal = component.entryModal();
    const closeSpy = vi.spyOn(modal, 'close');
    const payload: UpdateFoodEntry = {
      food: 'Soup',
      calorie: 180,
      timestamp: Date.now(),
      mealId: null,
    };

    component.editEntry({ entryId: 'abc', entry: payload });

    expect(foodEntryService.updateEntry).toHaveBeenCalledWith(
      'abc',
      payload,
    );
    expect(closeSpy).toHaveBeenCalled();
    expect(toastService.success).toHaveBeenCalledWith(
      'Food entry updated',
    );
    expect(reloadSpy).toHaveBeenCalled();
    expect(modal.saving()).toBe(false);
  });

  it('should not delete an entry when the user cancels confirmation', () => {
    createComponent();
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(false);

    component.deleteEntry('abc');

    expect(confirmSpy).toHaveBeenCalledWith('Delete Entry?');
    expect(foodEntryService.deleteUserEntry).not.toHaveBeenCalled();
    expect(component.deleting()).toBe(false);

    confirmSpy.mockRestore();
  });

  it('should delete a user entry, clear deleting, show a toast and reload the store', () => {
    createComponent();
    const reloadSpy = vi.spyOn(store, 'reload');
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(true);

    component.deleteEntry('abc');

    expect(foodEntryService.deleteUserEntry).toHaveBeenCalledWith(
      'abc',
    );
    expect(confirmSpy).toHaveBeenCalledWith('Delete Entry?');
    expect(component.deleting()).toBe(false);
    expect(toastService.success).toHaveBeenCalledWith(
      'Food entry deleted',
    );
    expect(reloadSpy).toHaveBeenCalled();

    confirmSpy.mockRestore();
  });
});
