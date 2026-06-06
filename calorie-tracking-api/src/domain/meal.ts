export interface Meal {
  id: string;
  name: string;
  maxFoodEntries: number;
}

export type NewMeal = Omit<Meal, 'id'>;

export type UpdateMeal = Partial<Omit<Meal, 'id'>>;
