import type { PipelineStage } from 'mongoose';

import type {
  EnrichedFoodEntry,
  FoodEntriesAnalytics,
  FoodEntry,
  GetFoodEntriesParams,
  NewFoodEntry,
  UpdateFoodEntry,
} from '../domain/food-entry.js';
import FoodEntryModel, {
  type FoodEntryDocument,
} from '../models/food-entry-model.js';
import type {
  Paginated,
  PaginateParams,
} from '../domain/paginated.js';
import type { UserDocument } from '../models/user-model.js';

function mapDocumentToEntry(doc: FoodEntryDocument): FoodEntry {
  return {
    id: doc._id.toString(),
    timestamp: doc.date.getTime(),
    food: doc.food,
    calorie: doc.calorie,
    userId: doc.user.toString(),
    mealId: doc.meal?.toString() ?? null,
  };
}

function buildEntriesParams(params: GetFoodEntriesParams) {
  return {
    ...(params.from || params.to
      ? {
          date: {
            ...(params.from ? { $gte: params.from } : null),
            ...(params.to ? { $lte: params.to } : null),
          },
        }
      : null),
    ...(params.food ? { food: params.food } : null),
    ...(params.userId ? { user: params.userId } : null),
    ...(params.mealId ? { meal: params.mealId } : null),
    ...(params.minCalorie || params.maxCalorie
      ? {
          calorie: {
            ...(params.minCalorie
              ? { $gte: params.minCalorie }
              : null),
            ...(params.maxCalorie
              ? { $lte: params.maxCalorie }
              : null),
          },
        }
      : null),
  };
}

export async function getEntries(
  { page, limit }: PaginateParams,
  params: GetFoodEntriesParams,
): Promise<Paginated<FoodEntry>> {
  const queryFilter = buildEntriesParams(params);
  const entries = await FoodEntryModel.find(queryFilter)
    .sort({ date: 'descending', _id: 'descending' })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const totalItems = await FoodEntryModel.countDocuments(queryFilter);

  return {
    items: entries.map(mapDocumentToEntry),
    totalItems,
  };
}

export async function getEnrichedEntries(
  { page, limit }: PaginateParams,
  params: GetFoodEntriesParams,
): Promise<Paginated<EnrichedFoodEntry>> {
  const queryFilter = buildEntriesParams(params);
  const entries = await FoodEntryModel.find(queryFilter)
    .sort({ date: 'descending', _id: 'descending' })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean()
    .populate('user', 'username name lastName');

  const totalItems = await FoodEntryModel.countDocuments(queryFilter);

  const items = entries.map((entry): EnrichedFoodEntry => {
    const user = entry.user as unknown as UserDocument;

    return {
      id: entry._id.toString(),
      timestamp: entry.date.getTime(),
      food: entry.food,
      calorie: entry.calorie,
      mealId: entry.meal?.toString() ?? null,
      user: {
        id: user._id.toString(),
        username: user.username,
        name: user.name ?? null,
        lastName: user.lastName ?? null,
      },
    };
  });

  return { items, totalItems };
}

function subtractDays(date: number | Date, days: number): number {
  const current = new Date(date);
  return current.setDate(current.getDate() - days);
}

function startOfDay(date: number | Date): number {
  return new Date(date).setHours(0, 0, 0, 0);
}

function endOfDay(date: number | Date): number {
  return new Date(date).setHours(23, 59, 59, 999);
}

export async function getEntriesAnalytics(): Promise<FoodEntriesAnalytics> {
  const now = new Date();
  const today = new Date(endOfDay(now));
  const lastWeek = new Date(startOfDay(subtractDays(now, 7)));
  const lastLastWeek = new Date(startOfDay(subtractDays(now, 14)));

  const pipeline: PipelineStage[] = [
    {
      $match: {
        date: { $lte: today, $gt: lastWeek },
      },
    },
    {
      $facet: {
        counts: [{ $count: 'entriesCount' }],
        usersAvg: [
          {
            $group: {
              _id: '$user',
              calorieAvg: { $avg: '$calorie' },
            },
          },
          { $sort: { calorieAvg: -1 } },
          { $limit: 25 },
          {
            $lookup: {
              from: 'users',
              localField: '_id',
              foreignField: '_id',
              as: 'users',
            },
          },
          {
            $replaceRoot: {
              newRoot: {
                $mergeObjects: [
                  { $arrayElemAt: ['$users', 0] },
                  '$$ROOT',
                ],
              },
            },
          },
          {
            $project: {
              _id: false,
              calorieAvg: { $trunc: ['$calorieAvg', 2] },
              username: true,
              name: true,
              lastName: true,
            },
          },
        ],
        mealsAvg: [
          {
            $group: {
              _id: '$meal',
              calorieAvg: { $avg: '$calorie' },
            },
          },
          { $sort: { calorieAvg: -1 } },
          { $limit: 25 },
          {
            $lookup: {
              from: 'meals',
              localField: '_id',
              foreignField: '_id',
              as: 'meals',
            },
          },
          {
            $replaceRoot: {
              newRoot: {
                $mergeObjects: [
                  { $arrayElemAt: ['$meals', 0] },
                  '$$ROOT',
                ],
              },
            },
          },
          {
            $project: {
              _id: false,
              calorieAvg: { $trunc: ['$calorieAvg', 2] },
              name: true,
            },
          },
        ],
      },
    },
  ];

  const aggResults = await FoodEntryModel.aggregate(pipeline);
  const pastTwoWeeksEntriesCount =
    await FoodEntryModel.countDocuments({
      date: { $lte: today, $gt: lastLastWeek },
    });

  if (aggResults.length === 0) {
    return {
      entriesCount: 0,
      lastWeekEntriesCount: pastTwoWeeksEntriesCount,
      topMealsCalorieAvg: [],
      topUsersCalorieAvg: [],
    };
  }

  const [{ counts, usersAvg, mealsAvg }] = aggResults;

  const entriesCount =
    counts && counts.length > 0 ? counts[0].entriesCount : 0;

  return {
    entriesCount,
    lastWeekEntriesCount: pastTwoWeeksEntriesCount - entriesCount,
    topUsersCalorieAvg: usersAvg,
    topMealsCalorieAvg: mealsAvg,
  };
}

export async function createEntry(
  foodEntry: NewFoodEntry,
): Promise<FoodEntry> {
  const entry = await FoodEntryModel.create({
    date: foodEntry.timestamp,
    food: foodEntry.food,
    calorie: foodEntry.calorie,
    user: foodEntry.userId,
    meal: foodEntry.mealId,
  });

  return mapDocumentToEntry(entry);
}

export async function getEntry(
  entryId: string,
): Promise<FoodEntry | null> {
  const entry = await FoodEntryModel.findById(entryId).lean();

  if (!entry) {
    return null;
  }

  return mapDocumentToEntry(entry);
}

export async function countEntries(
  params: GetFoodEntriesParams,
): Promise<number> {
  return await FoodEntryModel.countDocuments(
    buildEntriesParams(params),
  );
}

export async function updateEntry(
  entryId: string,
  update: UpdateFoodEntry,
): Promise<FoodEntry | null> {
  const entryUpdate = {
    date: update.timestamp,
    food: update.food,
    calorie: update.calorie,
    meal: update.mealId,
  };
  const entry = await FoodEntryModel.findByIdAndUpdate(
    entryId,
    entryUpdate,
    { returnDocument: 'after', runValidators: true },
  ).lean();

  if (!entry) {
    return null;
  }

  return mapDocumentToEntry(entry);
}

export async function deleteEntry({
  entryId,
  userId,
}: {
  entryId: string;
  userId?: string;
}): Promise<FoodEntry | null> {
  const entry = await FoodEntryModel.findOneAndDelete({
    _id: entryId,
    ...(userId ? { user: userId } : null),
  }).lean();

  if (!entry) {
    return null;
  }

  return mapDocumentToEntry(entry);
}
