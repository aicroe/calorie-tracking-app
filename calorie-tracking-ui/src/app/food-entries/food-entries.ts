import { DatePipe, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgbPagination } from '@ng-bootstrap/ng-bootstrap';

import { UserStore } from '../core/user-store';
import {
  FoodEntryFilters,
  NewFoodEntry,
  UpdateFoodEntry,
} from '../core/models/food-entry';
import { FoodEntryService } from '../core/food-entry-service';
import { ToastService } from '../core/toasts-service';
import { FoodEntriesStore } from './food-entries-store';
import { MealsStore } from './meals-store';
import { DateRangePicker } from '../shared/date-range-picker/date-range-picker';
import { FoodEntryModal } from './food-entry-modal/food-entry-modal';
import { FoodEntryFiltersPanel } from './food-entry-filters-panel/food-entry-filters-panel';
import { MealBadge } from './meal-badge/meal-badge';
import { FullNamePipe } from '../shared/full-name/full-name-pipe';

@Component({
  selector: 'app-food-entries',
  imports: [
    NgTemplateOutlet,
    DatePipe,

    NgbPagination,
    DateRangePicker,
    FoodEntryModal,
    FoodEntryFiltersPanel,
    MealBadge,
    FullNamePipe,
  ],
  templateUrl: './food-entries.html',
  styleUrl: './food-entries.scss',
  providers: [FoodEntriesStore, MealsStore],
})
export class FoodEntries {
  #destroyRef = inject(DestroyRef);
  #userStore = inject(UserStore);
  #entryService = inject(FoodEntryService);
  #toastService = inject(ToastService);
  #entriesStore = inject(FoodEntriesStore);
  #mealsStore = inject(MealsStore);

  entryModal = viewChild.required(FoodEntryModal);
  entries = this.#entriesStore.entries;
  entriesByDay = this.#entriesStore.entriesByDay;
  pagination = this.#entriesStore.pagination;
  isUser = computed(() => this.#userStore.role() === 'user');
  userCalorieLimit = this.#userStore.calorieLimit;
  deleting = signal(false);
  dateRange = computed(() => {
    const { from, to } = this.#entriesStore.filters();
    return { from, to };
  });
  min = Math.min;

  constructor() {
    this.#mealsStore.load();

    const params = computed(() => ({
      pagination: this.#entriesStore.pagination(),
      filters: this.#entriesStore.filters(),
    }));

    if (this.isUser()) {
      this.#entriesStore.loadUserEntries(params);
    } else {
      this.#entriesStore.loadEntries(params);
    }
  }

  updateDateRange(dateRange: { from: number; to: number }): void {
    this.#entriesStore.updateDateRange(dateRange);
  }

  updateFilters(filters: Partial<FoodEntryFilters>): void {
    this.#entriesStore.updateFilters(filters);
  }

  updatePage(page: number): void {
    this.#entriesStore.updatePage(page);
  }

  addNewEntry(entry: NewFoodEntry): void {
    const request = this.isUser()
      ? this.#entryService.addUserEntry(entry)
      : this.#entryService.addEntry(entry);

    const entryModal = this.entryModal();
    entryModal.saving.set(true);
    request.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe({
      next: () => {
        entryModal.saving.set(false);
        entryModal.close();

        this.#toastService.success('Food entry added');
        this.#entriesStore.reload();
      },
      error: () => {
        entryModal.saving.set(false);
      },
    });
  }

  openEditEntry(entryId: string): void {
    this.#entryService
      .getEntry(entryId)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe({
        next: (entry) => {
          this.entryModal().open({ editingEntry: entry });
        },
      });
  }

  editEntry({
    entryId,
    entry,
  }: {
    entryId: string;
    entry: UpdateFoodEntry;
  }): void {
    const entryModal = this.entryModal();
    entryModal.saving.set(true);
    this.#entryService
      .updateEntry(entryId, entry)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe({
        next: () => {
          entryModal.saving.set(false);
          entryModal.close();

          this.#toastService.success('Food entry updated');
          this.#entriesStore.reload();
        },
        error: () => {
          entryModal.saving.set(false);
        },
      });
  }

  deleteEntry(entryId: string): void {
    if (!confirm('Delete Entry?')) {
      return;
    }

    const request = this.isUser()
      ? this.#entryService.deleteUserEntry(entryId)
      : this.#entryService.deleteEntry(entryId);

    this.deleting.set(true);
    request.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe({
      next: () => {
        this.deleting.set(false);
        this.#toastService.success('Food entry deleted');
        this.#entriesStore.reload();
      },
      error: () => {
        this.deleting.set(false);
      },
    });
  }
}
