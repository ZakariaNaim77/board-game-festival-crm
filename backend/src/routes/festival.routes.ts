import { Router } from 'express';

import {
  getFestivals,
  getFestival,
  postFestival,
  putFestival,
  deleteFestivalController,
} from '../controllers/festival.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireLevel } from '../middleware/authorization.middleware.js';

const router = Router();

router.get('/', getFestivals);
router.get('/:id', getFestival);
router.post('/', requireAuth, requireLevel(5), postFestival);
router.put('/:id', requireAuth, requireLevel(5), putFestival);
router.delete('/:id', requireAuth, requireLevel(5), deleteFestivalController);

export default router;