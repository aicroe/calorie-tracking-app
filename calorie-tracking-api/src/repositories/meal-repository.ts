import type { Meal, NewMeal, UpdateMeal } from '../domain/meal.js';
import MealModel, {
  type MealDocument,
} from '../models/meal-model.js';

export async function existsByName(name: string): Promise<boolean> {
  const meal = await MealModel.exists({ name });
  return !!meal;
}

function mapDocumentToMeal(doc: MealDocument): Meal {
  return {
    id: doc._id.toString(),
    name: doc.name,
    maxFoodEntries: doc.maxFoodEntries,
  };
}

export async function getMeals(): Promise<Meal[]> {
  const meals = await MealModel.find({}).lean();

  return meals.map(mapDocumentToMeal);
}

export async function createMeal(meal: NewMeal): Promise<Meal> {
  const created = await MealModel.create({
    name: meal.name,
    maxFoodEntries: meal.maxFoodEntries,
  });

  return mapDocumentToMeal(created);
}

export async function getMeal(mealId: string): Promise<Meal | null> {
  const meal = await MealModel.findById(mealId).lean();

  if (!meal) {
    return null;
  }

  return mapDocumentToMeal(meal);
}

export async function updateMeal(
  mealId: string,
  update: UpdateMeal,
): Promise<Meal | null> {
  const meal = await MealModel.findByIdAndUpdate(
    mealId,
    { name: update.name, maxFoodEntries: update.maxFoodEntries },
    { returnDocument: 'after', runValidators: true },
  ).lean();

  if (!meal) {
    return null;
  }

  return mapDocumentToMeal(meal);
}

export async function deleteMeal(
  mealId: string,
): Promise<Meal | null> {
  const meal = await MealModel.findByIdAndDelete(mealId).lean();

  if (!meal) {
    return null;
  }

  return mapDocumentToMeal(meal);
}
