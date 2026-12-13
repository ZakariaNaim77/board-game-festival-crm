import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../shared/errors/app-error.js';
import type { NiveauRole } from '../shared/types/auth.types.js';

export function requireLevel(minLevel: NiveauRole) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError(401, 'NON_AUTHENTIFIE', 'Authentification requise.');
    }

    if (req.user.niveauRole < minLevel) {
      throw new AppError(
        403,
        'ACCES_REFUSE',
        'Droits insuffisants pour cette action.',
      );
    }

    next();
  };
}

export function requireTreasurer(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    throw new AppError(401, 'NON_AUTHENTIFIE', 'Authentification requise.');
  }

  // Le Super Admin (niveau 5) hérite des droits du trésorier
  if (!req.user.estTresorier && req.user.niveauRole !== 5) {
    throw new AppError(
      403,
      'ACCES_REFUSE',
      'Action réservée au trésorier ou au Super Admin.',
    );
  }

  next();
}