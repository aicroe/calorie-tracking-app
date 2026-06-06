export interface FoodEntry {
  id: string;
  timestamp: number;
  calorie: number;
  food: string;
  mealId: string | null;
}

export interface FoodEntryUser {
  id: string;
  username: string;
  name: string | null;
  lastName: string | null;
}

export type EnrichedFoodEntry = FoodEntry & {
  user: FoodEntryUser;
};

export type NewFoodEntry = Omit<FoodEntry, 'id'> & {
  userId?: string;
};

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

export interface FoodEntryFilters {
  from: number;
  to: number;
  mealId?: string;
}
