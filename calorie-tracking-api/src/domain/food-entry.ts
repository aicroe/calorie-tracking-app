export interface FoodEntry {
  id: string;
  timestamp: number;
  food: string;
  calorie: number;
  userId: string;
  mealId: string | null;
}

export interface FoodEntryUser {
  id: string;
  username: string;
  name: string | null;
  lastName: string | null;
}

export type EnrichedFoodEntry = Omit<FoodEntry, 'userId'> & {
  user: FoodEntryUser;
};

export type NewFoodEntry = Omit<FoodEntry, 'id'>;

export type NewUserFoodEntry = Omit<FoodEntry, 'id' | 'userId'>;

export type UpdateFoodEntry = Partial<
  Omit<FoodEntry, 'id' | 'userId'>
>;

export interface FoodEntriesByDay {
  timestamp: number;
  calories: number;
  entries: FoodEntry[];
}

export interface FoodEntriesAnalytics {
  entriesCount: number;
  lastWeekEntriesCount: number;
  topUsersCalorieAvg: {
    username: string;
    name: string | null;
    lastName: string | null;
    calorieAvg: number;
  }[];
  topMealsCalorieAvg: {
    name: string | null;
    calorieAvg: number;
  }[];
}

export interface GetFoodEntriesParams {
  from?: number;
  to?: number;
  food?: string;
  minCalorie?: number;
  maxCalorie?: number;
  userId?: string;
  mealId?: string;
}
