import type {
  EnrichedFoodEntry,
  FoodEntriesAnalytics,
  FoodEntriesByDay,
  FoodEntry,
  GetFoodEntriesParams,
  NewFoodEntry,
  UpdateFoodEntry,
} from '../domain/food-entry.js';
import type { Meal } from '../domain/meal.js';
import type {
  Paginated,
  PaginateParams,
} from '../domain/paginated.js';
import {
  NotFoundError,
  UnprocessableEntityError,
} from '../domain/api-error.js';
import * as foodEntryRepository from '../repositories/food-entry-repository.js';
import * as userRepository from '../repositories/user-repository.js';
import * as mealRepository from '../repositories/meal-repository.js';

export async function getEntries(
  paginatedParams: PaginateParams,
  params: GetFoodEntriesParams,
): Promise<Paginated<FoodEntry>> {
  return foodEntryRepository.getEntries(paginatedParams, params);
}

export async function getEnrichedEntries(
  paginatedParams: PaginateParams,
  params: GetFoodEntriesParams,
): Promise<Paginated<EnrichedFoodEntry>> {
  return foodEntryRepository.getEnrichedEntries(
    paginatedParams,
    params,
  );
}

export async function getEntriesAnalytics(): Promise<FoodEntriesAnalytics> {
  return foodEntryRepository.getEntriesAnalytics();
}

function getDayRange(timestamp: number): {
  from: number;
  to: number;
} {
  const date = new Date(timestamp);
  return {
    from: date.setHours(0, 0, 0, 0), // start of the day
    to: date.setHours(23, 59, 59, 999), // end of the day
  };
}

export async function getEntriesByDay(
  paginatedParams: PaginateParams,
  params: GetFoodEntriesParams,
): Promise<Paginated<FoodEntriesByDay>> {
  const { items: entries, totalItems } = await getEntries(
    paginatedParams,
    params,
  );

  if (entries.length === 0) {
    return { items: [], totalItems };
  }

  const entriesByDay: FoodEntriesByDay[] = [];

  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index]!;
    const { from, to } = getDayRange(entry.timestamp);
    const dayEntries: FoodEntry[] = [entry];
    let dayCalories = entry.calorie;

    index++;
    while (index < entries.length) {
      const nextEntry = entries[index]!;
      const { timestamp, calorie } = nextEntry;
      if (from <= timestamp && timestamp <= to) {
        dayEntries.push(nextEntry);
        dayCalories += calorie;
        index++;
      } else {
        index--;
        break;
      }
    }

    entriesByDay.push({
      timestamp: entry.timestamp,
      calories: dayCalories,
      entries: dayEntries,
    });
  }

  return { items: entriesByDay, totalItems };
}

async function validateMaxFoodEntries(
  meal: { id: string; maxFoodEntries: number },
  foodEntry: { timestamp: number; userId: string },
): Promise<void> {
  const existingEntries = await foodEntryRepository.countEntries({
    ...getDayRange(foodEntry.timestamp),
    userId: foodEntry.userId,
    mealId: meal.id,
  });

  if (existingEntries >= (meal.maxFoodEntries ?? Infinity)) {
    throw new UnprocessableEntityError(
      'Meal daily maximum food entries reached',
    );
  }
}

export async function createEntry(
  foodEntry: NewFoodEntry,
): Promise<FoodEntry> {
  if (!(await userRepository.exists(foodEntry.userId))) {
    throw new NotFoundError(`User with this id was not found`);
  }

  let meal: Meal | null = null;
  if (
    foodEntry.mealId &&
    !(meal = await mealRepository.getMeal(foodEntry.mealId))
  ) {
    throw new NotFoundError(`Meal with this id was not found`);
  }

  if (meal) {
    await validateMaxFoodEntries(meal, foodEntry);
  }

  return foodEntryRepository.createEntry(foodEntry);
}

export async function getEntry(entryId: string): Promise<FoodEntry> {
  const entry = await foodEntryRepository.getEntry(entryId);

  if (!entry) {
    throw new NotFoundError(`Food entry not found`);
  }

  return entry;
}

export async function updateEntry(
  entryId: string,
  update: UpdateFoodEntry,
): Promise<FoodEntry> {
  let meal: Meal | null = null;
  if (
    update.mealId &&
    !(meal = await mealRepository.getMeal(update.mealId))
  ) {
    throw new NotFoundError(`Meal with this id was not found`);
  }

  const entry = await foodEntryRepository.getEntry(entryId);
  if (!entry) {
    throw new NotFoundError(`Food entry not found`);
  }

  if (meal) {
    await validateMaxFoodEntries(meal, {
      timestamp: update.timestamp ?? entry.timestamp,
      userId: entry.userId,
    });
  }

  const updatedEntry = await foodEntryRepository.updateEntry(
    entryId,
    update,
  );
  if (!updatedEntry) {
    throw new NotFoundError(`Food entry not found`);
  }

  return updatedEntry;
}

export async function deleteEntry(entryId: string): Promise<void> {
  const entry = await foodEntryRepository.deleteEntry({ entryId });

  if (!entry) {
    throw new NotFoundError(`Food entry not found`);
  }
}

export async function deleteUserFoodEntry(
  userId: string,
  entryId: string,
): Promise<void> {
  const entry = await foodEntryRepository.deleteEntry({
    userId,
    entryId,
  });

  if (!entry) {
    throw new NotFoundError(`Food entry not found`);
  }
}
