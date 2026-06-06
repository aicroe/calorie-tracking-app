import { Component, computed, inject, input } from '@angular/core';

import { MealsStore } from '../meals-store';

const BADGE_CLASSES = [
  'bg-primary-subtle text-primary-emphasis',
  'bg-secondary-subtle text-secondary-emphasis',
  'bg-success-subtle text-success-emphasis',
  'bg-danger-subtle text-danger-emphasis',
  'bg-warning-subtle text-warning-emphasis',
  'bg-info-subtle text-info-emphasis',
  'bg-dark-subtle text-dark-emphasis',
  'text-bg-primary',
  'text-bg-secondary',
  'text-bg-success',
  'text-bg-danger',
  'text-bg-warning',
  'text-bg-info',
  'text-bg-light',
  'text-bg-dark',
];

@Component({
  selector: 'app-meal-badge',
  imports: [],
  templateUrl: './meal-badge.html',
})
export class MealBadge {
  #mealsStore = inject(MealsStore);

  mealId = input.required<string>();

  mealNameColorMap = computed(() => {
    const map = new Map<string, string | undefined>();
    this.#mealsStore.meals()?.forEach(({ name }, index) => {
      map.set(name, BADGE_CLASSES[index % BADGE_CLASSES.length]);
    });
    return map;
  });

  meal = computed(() => {
    const meals = this.#mealsStore.meals();
    const meal = meals?.find(({ id }) => id === this.mealId());

    if (meal === undefined) {
      return null;
    }

    return {
      name: meal.name,
      className: this.mealNameColorMap().get(meal.name),
    };
  });
}
