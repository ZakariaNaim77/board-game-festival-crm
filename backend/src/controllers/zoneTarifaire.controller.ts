import type { Request, Response } from 'express';

import {
  listZonesTarifaires,
  findZoneTarifaire,
  addZoneTarifaire,
  editZoneTarifaire,
  removeZoneTarifaire,
} from '../services/zoneTarifaire.service.js';

import { zoneTarifaireSchema } from '../validation/zoneTarifaire.schema.js';


export async function getZonesTarifaires(
  req: Request,
  res: Response
) {
  try {
    const zones = await listZonesTarifaires();

    res.status(200).json(zones);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}


export async function getZoneTarifaire(
  req: Request,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    const zone = await findZoneTarifaire(id);

    if (!zone) {
      return res.status(404).json({
        message: 'Zone tarifaire introuvable',
      });
    }

    res.status(200).json(zone);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}


export async function postZoneTarifaire(
  req: Request,
  res: Response
) {
  const validation = zoneTarifaireSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: 'Données invalides',
      errors: validation.error.issues,
    });
  }

  try {
    const zone = await addZoneTarifaire(validation.data);

    res.status(201).json(zone);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}


export async function putZoneTarifaire(
  req: Request,
  res: Response
) {
  const id = Number(req.params.id);

  const validation = zoneTarifaireSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: 'Données invalides',
      errors: validation.error.issues,
    });
  }

  try {
    const zone = await editZoneTarifaire(
      id,
      validation.data
    );

    if (!zone) {
      return res.status(404).json({
        message: 'Zone tarifaire introuvable',
      });
    }

    res.status(200).json(zone);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}


export async function deleteZoneTarifaireController(
  req: Request,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    const zone = await removeZoneTarifaire(id);

    if (!zone) {
      return res.status(404).json({
        message: 'Zone tarifaire introuvable',
      });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}