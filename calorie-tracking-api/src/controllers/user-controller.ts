import type { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import z from 'zod';

import * as userService from '../services/user-service.js';
import * as foodEntryService from '../services/food-entry-service.js';

export async function getUsers(req: Request, res: Response) {
  const users = await userService.getUsers();

  res.status(200).json(users);
}

export async function getUser(req: Request, res: Response) {
  const { username } = req.user!;

  const user = await userService.getUser(username);

  res.status(200).json(user);
}

export async function getFoodEntries(req: Request, res: Response) {
  const paginatedParams = z
    .object({
      page: z.coerce.number().positive().default(1),
      limit: z.coerce.number().positive().default(1),
    })
    .parse(req.query);
  const params = z
    .object({
      from: z.coerce.number().positive().exactOptional(),
      to: z.coerce.number().positive().exactOptional(),
      food: z.string().exactOptional(),
      mealId: z.custom<string>(isValidObjectId).exactOptional(),
    })
    .parse(req.query);
  const { sub: userId } = req.user!;

  const entries = await foodEntryService.getEntriesByDay(
    paginatedParams,
    { ...params, userId },
  );

  res.status(200).json(entries);
}

export async function createFoodEntry(req: Request, res: Response) {
  const newEntry = z
    .object({
      timestamp: z.number().min(0),
      food: z.string(),
      calorie: z.number().min(1),
      mealId: z.custom<string>(isValidObjectId).nullable(),
    })
    .parse(req.body);

  const { sub: userId } = req.user!;
  const entry = await foodEntryService.createEntry({
    ...newEntry,
    userId,
  });

  res.status(201).json(entry);
}

export async function deleteFoodEntry(req: Request, res: Response) {
  const entryId = z
    .custom<string>(isValidObjectId)
    .parse(req.params['entryId']);

  const { sub: userId } = req.user!;
  await foodEntryService.deleteUserFoodEntry(userId, entryId);

  res.status(204).end();
}
