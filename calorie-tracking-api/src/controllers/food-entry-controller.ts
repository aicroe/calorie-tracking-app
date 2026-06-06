import type { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import * as z from 'zod';

import * as foodEntryService from '../services/food-entry-service.js';

export async function getEntries(req: Request, res: Response) {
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
      userId: z.custom<string>(isValidObjectId).exactOptional(),
      mealId: z.custom<string>(isValidObjectId).exactOptional(),
    })
    .parse(req.query);

  const entries = await foodEntryService.getEnrichedEntries(
    paginatedParams,
    params,
  );

  res.status(200).json(entries);
}

export async function getEntriesAnalytics(
  req: Request,
  res: Response,
) {
  const analytics = await foodEntryService.getEntriesAnalytics();

  res.status(200).json(analytics);
}

export async function createEntry(req: Request, res: Response) {
  const newEntrySchema = z.object({
    timestamp: z.number().min(0),
    food: z.string(),
    calorie: z.number().min(1),
    userId: z.custom<string>(isValidObjectId),
    mealId: z.custom<string>(isValidObjectId).nullable(),
  });
  const body = newEntrySchema.parse(req.body);

  const newEntry = await foodEntryService.createEntry(body);

  res.status(201).json(newEntry);
}

export async function getEntry(req: Request, res: Response) {
  const entryId = z
    .custom<string>(isValidObjectId)
    .parse(req.params['entryId']);

  const entry = await foodEntryService.getEntry(entryId);

  res.status(200).json(entry);
}

export async function updateEntry(req: Request, res: Response) {
  const updateEntrySchema = z.object({
    timestamp: z.number().min(0).exactOptional(),
    food: z.string().exactOptional(),
    calorie: z.number().min(1).exactOptional(),
    mealId: z
      .custom<string>(isValidObjectId)
      .nullable()
      .exactOptional(),
  });
  const entryId = z
    .custom<string>(isValidObjectId)
    .parse(req.params['entryId']);
  const update = updateEntrySchema.parse(req.body);

  const entry = await foodEntryService.updateEntry(entryId, update);

  res.status(200).json(entry);
}

export async function deleteEntry(req: Request, res: Response) {
  const entryId = z
    .custom<string>(isValidObjectId)
    .parse(req.params['entryId']);

  await foodEntryService.deleteEntry(entryId);

  res.status(204).end();
}
