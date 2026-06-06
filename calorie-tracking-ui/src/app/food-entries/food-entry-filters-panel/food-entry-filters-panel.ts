import { Component, computed, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Meal } from '../../core/models/meal';
import { FoodEntryFilters } from '../../core/models/food-entry';
import { FoodEntriesStore } from '../food-entries-store';
import { MealsStore } from '../meals-store';

@Component({
  selector: 'app-food-entry-filters-panel',
  imports: [FormsModule],
  templateUrl: './food-entry-filters-panel.html',
})
export class FoodEntryFiltersPanel {
  #mealsStore = inject(MealsStore);
  #entriesStore = inject(FoodEntriesStore);

  filtersUpdated = output<Partial<FoodEntryFilters>>();

  meals = computed<Meal[]>(() => this.#mealsStore.meals() ?? []);
  selectedMealId = computed(
    () => this.#entriesStore.filters().mealId,
  );

  updateSelectedMealId(mealId: string | null): void {
    if (mealId === null) {
      this.filtersUpdated.emit({ mealId: undefined });
    } else {
      this.filtersUpdated.emit({ mealId });
    }
  }
}
