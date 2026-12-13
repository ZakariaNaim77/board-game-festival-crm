import { Router } from 'express';

import {
  getZonesTarifaires,
  getZoneTarifaire,
  postZoneTarifaire,
  putZoneTarifaire,
  deleteZoneTarifaireController,
} from '../controllers/zoneTarifaire.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireLevel } from '../middleware/authorization.middleware.js';

const router = Router();

router.get('/', requireAuth, getZonesTarifaires);
router.get('/:id', requireAuth, getZoneTarifaire);
router.post('/', requireAuth, requireLevel(5), postZoneTarifaire);
router.put('/:id', requireAuth, requireLevel(5), putZoneTarifaire);
router.delete('/:id', requireAuth, requireLevel(5), deleteZoneTarifaireController);

export default router;