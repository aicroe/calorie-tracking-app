import { Router } from 'express';

import * as userController from '../controllers/user-controller.js';
import auth from '../middlewares/auth.js';
import roleAccess from '../middlewares/role-access.js';

const router = Router();

router.use(auth);
router.use(roleAccess(['admin']));

router.get('/', userController.getUsers);

export default router;
