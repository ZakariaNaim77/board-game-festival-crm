import { Router } from 'express';

import {
  getZonesPlan,
  getZonePlan,
  postZonePlan,
  putZonePlan,
  deleteZonePlanController,
} from '../controllers/zonePlan.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware.js';
import { requireLevel } from '../middleware/authorization.middleware.js';

const router = Router();

router.get('/', optionalAuth, getZonesPlan);
router.get('/:id', optionalAuth, getZonePlan);
router.post('/', requireAuth, requireLevel(5), postZonePlan);
router.put('/:id', requireAuth, requireLevel(5), putZonePlan);
router.delete('/:id', requireAuth, requireLevel(5), deleteZonePlanController);

export default router;