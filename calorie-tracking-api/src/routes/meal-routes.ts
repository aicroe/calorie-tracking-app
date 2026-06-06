import { Router } from 'express';

import * as mealController from '../controllers/meal-controller.js';
import auth from '../middlewares/auth.js';
import roleAccess from '../middlewares/role-access.js';

const router = Router();

router.use(auth);

router.get(
  '/',
  roleAccess(['user', 'admin']),
  mealController.getMeals,
);
router.post('/', roleAccess(['admin']), mealController.createMeal);
router.get(
  '/:mealId',
  roleAccess(['user', 'admin']),
  mealController.getMeal,
);
router.patch(
  '/:mealId',
  roleAccess(['admin']),
  mealController.updateMeal,
);
router.delete(
  '/:mealId',
  roleAccess(['admin']),
  mealController.deleteMeal,
);

export default router;
