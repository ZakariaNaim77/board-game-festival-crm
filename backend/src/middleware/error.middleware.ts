import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../shared/errors/app-error.js';

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      code: 'VALIDATION_INVALIDE',
      message: 'Les données envoyées sont invalides.',
      details: err.issues.map((issue) => ({
        champ: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  console.error('Erreur serveur non gérée :', err);
  res.status(500).json({
    code: 'ERREUR_INTERNE',
    message: 'Une erreur interne est survenue.',
  });
}