import type { Request, Response } from 'express';

import {
  listFestivals,
  findFestival,
  addFestival,
  editFestival,
  removeFestival,
} from '../services/festival.service.js';

import { festivalSchema } from '../validation/festival.schema.js';

export async function getFestivals(
  _req: Request,
  res: Response,
) {
  try {
    const festivals = await listFestivals();

    res.status(200).json(festivals);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Erreur lors de la récupération des festivals',
    });
  }
}

export async function getFestival(
  req: Request,
  res: Response,
) {
  try {
    const id = Number(req.params['id']);

    const festival = await findFestival(id);

    if (!festival) {
      res.status(404).json({
        message: 'Festival introuvable',
      });
      return;
    }

    res.status(200).json(festival);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Erreur serveur',
    });
  }
}

export async function postFestival(
  req: Request,
  res: Response,
) {
  try {
    const parsed = festivalSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        message: 'Données invalides',
        errors: parsed.error.issues,
      });
      return;
    }

    const festival = await addFestival(parsed.data);

    res.status(201).json(festival);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Erreur lors de la création du festival',
    });
  }
}

export async function putFestival(
  req: Request,
  res: Response,
) {
  try {
    const id = Number(req.params['id']);

    const parsed = festivalSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        message: 'Données invalides',
        errors: parsed.error.issues,
      });
      return;
    }

    const festival = await editFestival(id, parsed.data);

    if (!festival) {
      res.status(404).json({
        message: 'Festival introuvable',
      });
      return;
    }

    res.status(200).json(festival);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Erreur lors de la modification du festival',
    });
  }
}

export async function deleteFestivalController(
  req: Request,
  res: Response,
) {
  try {
    const id = Number(req.params['id']);

    const festival = await removeFestival(id);

    if (!festival) {
      res.status(404).json({
        message: 'Festival introuvable',
      });
      return;
    }

    res.status(204).send();
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Impossible de supprimer le festival',
    });
  }
}