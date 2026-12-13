import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../shared/errors/app-error.js';
import type { AccessTokenPayload } from '../shared/types/auth.types.js';
import {
  ACCESS_COOKIE_NAME,
  verifyAccessToken,
} from '../shared/utils/crypto.utils.js';

declare global {
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
    }
  }
}

export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const token = req.cookies?.[ACCESS_COOKIE_NAME];

  if (typeof token !== 'string' || token.length === 0) {
    throw new AppError(401, 'NON_AUTHENTIFIE', 'Authentification requise.');
  }

  req.user = verifyAccessToken(token);
  next();
}

export function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const token = req.cookies?.[ACCESS_COOKIE_NAME];

  if (typeof token === 'string' && token.length > 0) {
    try {
      req.user = verifyAccessToken(token);
    } catch {
      delete req.user;
    }
  }

  next();
}