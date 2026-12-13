import type { Request, Response } from 'express';

import {
  listZonesPlan,
  findZonePlan,
  addZonePlan,
  editZonePlan,
  removeZonePlan,
  ZonePlanTableLimitError,
} from '../services/zonePlan.service.js';

import { zonePlanSchema } from '../validation/zonePlan.schema.js';


export async function getZonesPlan(
  req: Request,
  res: Response
) {
  try {
    const zones = await listZonesPlan(Boolean(req.user));

    res.status(200).json(zones);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}


export async function getZonePlan(
  req: Request,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    const zone = await findZonePlan(id, Boolean(req.user));

    if (!zone) {
      return res.status(404).json({
        message: 'Zone de plan introuvable',
      });
    }

    res.status(200).json(zone);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}


export async function postZonePlan(
  req: Request,
  res: Response
) {
  const validation = zonePlanSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: 'Données invalides',
      errors: validation.error.issues,
    });
  }

  try {
    const zone = await addZonePlan(validation.data);

    res.status(201).json(zone);
  } catch (error) {
    if (error instanceof ZonePlanTableLimitError) {
      return res.status(400).json({
        message: error.message,
      });
    }

    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}


export async function putZonePlan(
  req: Request,
  res: Response
) {
  const id = Number(req.params.id);

  const validation = zonePlanSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: 'Données invalides',
      errors: validation.error.issues,
    });
  }

  try {
    const zone = await editZonePlan(
      id,
      validation.data
    );

    if (!zone) {
      return res.status(404).json({
        message: 'Zone de plan introuvable',
      });
    }

    res.status(200).json(zone);
  } catch (error) {
    if (error instanceof ZonePlanTableLimitError) {
      return res.status(400).json({
        message: error.message,
      });
    }

    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}


export async function deleteZonePlanController(
  req: Request,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    const zone = await removeZonePlan(id);

    if (!zone) {
      return res.status(404).json({
        message: 'Zone de plan introuvable',
      });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}