import type { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import z from 'zod';

import * as mealService from '../services/meal-service.js';

export async function getMeals(req: Request, res: Response) {
  const meals = await mealService.getMeals();

  res.status(200).json(meals);
}

export async function createMeal(req: Request, res: Response) {
  const newMeal = z
    .object({
      name: z.string(),
      maxFoodEntries: z.number().min(1),
    })
    .parse(req.body);

  const meal = await mealService.createMeal(newMeal);

  res.status(201).json(meal);
}

export async function getMeal(req: Request, res: Response) {
  const mealId = z
    .custom<string>(isValidObjectId)
    .parse(req.params['mealId']);

  const meal = await mealService.getMeal(mealId);

  res.status(200).json(meal);
}

export async function updateMeal(req: Request, res: Response) {
  const mealId = z
    .custom<string>(isValidObjectId)
    .parse(req.params['mealId']);
  const updateMeal = z
    .object({
      name: z.string().exactOptional(),
      maxFoodEntries: z.number().min(1).exactOptional(),
    })
    .parse(req.body);

  const meal = await mealService.updateMeal(mealId, updateMeal);

  res.status(200).json(meal);
}

export async function deleteMeal(req: Request, res: Response) {
  const mealId = z
    .custom<string>(isValidObjectId)
    .parse(req.params['mealId']);

  await mealService.deleteMeal(mealId);

  res.status(204).end();
}
