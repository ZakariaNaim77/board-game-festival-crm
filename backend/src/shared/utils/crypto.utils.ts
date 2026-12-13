import crypto from 'node:crypto';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors/app-error.js';
import type { AccessTokenPayload, NiveauRole } from '../types/auth.types.js';

export const ACCESS_COOKIE_NAME = 'access_token';
export const REFRESH_COOKIE_NAME = 'refresh_token';
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 jours

function getJwtSecret(): string {
  const secret = process.env['JWT_SECRET'];
  if (!secret) {
    throw new Error("Variable d'environnement manquante : JWT_SECRET");
  }
  return secret;
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return argon2.hash(plainPassword, {
    type: argon2.argon2id,
    memoryCost: 19456, 
    timeCost: 2,
    parallelism: 1,
  });
}

export async function verifyPassword(
  passwordHash: string,
  plainPassword: string,
): Promise<boolean> {
  try {
    return await argon2.verify(passwordHash, plainPassword);
  } catch {
    return false;
  }
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(
    {
      niveauRole: payload.niveauRole,
      estTresorier: payload.estTresorier,
    },
    getJwtSecret(),
    {
      algorithm: 'HS256',
      subject: String(payload.sub),
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    },
  );
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ['HS256'],
    });

    if (typeof decoded !== 'object' || decoded === null) {
      throw new AppError(401, 'TOKEN_INVALIDE', 'Jeton invalide.');
    }

    const sub = Number(decoded.sub);
    const niveauRole = decoded['niveauRole'];
    const estTresorier = decoded['estTresorier'];

    if (
      !Number.isInteger(sub) ||
      typeof niveauRole !== 'number' ||
      niveauRole < 1 ||
      niveauRole > 5 ||
      typeof estTresorier !== 'boolean'
    ) {
      throw new AppError(401, 'TOKEN_INVALIDE', 'Contenu du jeton invalide.');
    }

    return {
      sub,
      niveauRole: niveauRole as NiveauRole,
      estTresorier,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(401, 'TOKEN_EXPIRE', "Jeton d'accès expiré.");
    }
    throw new AppError(401, 'TOKEN_INVALIDE', "Jeton d'accès invalide.");
  }
}

export function generateRefreshToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function generateTokenFamily(): string {
  return crypto.randomUUID();
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}