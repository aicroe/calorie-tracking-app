import type { Meal, NewMeal, UpdateMeal } from '../domain/meal.js';
import { ConflictError, NotFoundError } from '../domain/api-error.js';
import * as mealRepository from '../repositories/meal-repository.js';

export async function getMeals(): Promise<Meal[]> {
  return mealRepository.getMeals();
}

export async function createMeal(meal: NewMeal): Promise<Meal> {
  const exists = await mealRepository.existsByName(meal.name);

  if (exists) {
    throw new ConflictError('Meal with this name already exists');
  }

  return mealRepository.createMeal(meal);
}

export async function getMeal(mealId: string): Promise<Meal | null> {
  return mealRepository.getMeal(mealId);
}

export async function updateMeal(
  mealId: string,
  update: UpdateMeal,
): Promise<Meal> {
  if (
    update.name &&
    (await mealRepository.existsByName(update.name))
  ) {
    throw new ConflictError('Meal with this name already exists');
  }

  const meal = await mealRepository.updateMeal(mealId, update);

  if (!meal) {
    throw new NotFoundError('Meal not found');
  }

  return meal;
}

export async function deleteMeal(mealId: string): Promise<void> {
  const meal = await mealRepository.deleteMeal(mealId);

  if (!meal) {
    throw new NotFoundError('Meal not found');
  }
}
