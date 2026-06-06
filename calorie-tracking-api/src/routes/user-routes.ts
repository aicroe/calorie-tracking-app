import { Router } from 'express';

import * as userController from '../controllers/user-controller.js';
import auth from '../middlewares/auth.js';
import roleAccess from '../middlewares/role-access.js';

const router = Router();

router.use(auth);
router.use(roleAccess(['admin', 'user']));

router.get('/', userController.getUser);
router.get('/food-entries', userController.getFoodEntries);
router.post('/food-entries', userController.createFoodEntry);
router.delete(
  '/food-entries/:entryId',
  userController.deleteFoodEntry,
);

export default router;
