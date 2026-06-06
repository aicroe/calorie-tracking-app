import { Router } from 'express';

import * as foodEntryController from '../controllers/food-entry-controller.js';
import auth from '../middlewares/auth.js';
import roleAccess from '../middlewares/role-access.js';

const router = Router();

router.use(auth);
router.use(roleAccess(['admin']));

router.get('/', foodEntryController.getEntries);
router.get('/analytics', foodEntryController.getEntriesAnalytics);
router.post('/', foodEntryController.createEntry);
router.get('/:entryId', foodEntryController.getEntry);
router.patch('/:entryId', foodEntryController.updateEntry);
router.delete('/:entryId', foodEntryController.deleteEntry);

export default router;
