import type { CookieOptions, Request, Response } from 'express';
import {
  getCurrentUser,
  login,
  logout,
  refreshSession,
} from '../services/auth.service.js';
import { AppError } from '../shared/errors/app-error.js';
import {
  ACCESS_COOKIE_NAME,
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_COOKIE_NAME,
  REFRESH_TOKEN_TTL_MS,
} from '../shared/utils/crypto.utils.js';
import { loginSchema } from '../validation/auth.schema.js';

function getBaseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env['COOKIE_SECURE'] === 'true',
    sameSite: 'lax',
  };
}

function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
): void {
  const base = getBaseCookieOptions();

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...base,
    path: '/api/v1',
    maxAge: ACCESS_TOKEN_TTL_SECONDS * 1000,
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...base,
    path: '/api/v1/auth',
    maxAge: REFRESH_TOKEN_TTL_MS,
  });
}

function clearAuthCookies(res: Response): void {
  const base = getBaseCookieOptions();

  res.clearCookie(ACCESS_COOKIE_NAME, { ...base, path: '/api/v1' });
  res.clearCookie(REFRESH_COOKIE_NAME, { ...base, path: '/api/v1/auth' });
}

export async function loginController(
  req: Request,
  res: Response,
): Promise<void> {
  const input = loginSchema.parse(req.body);
  const session = await login(input);

  setAuthCookies(res, session.accessToken, session.refreshToken);
  res.status(200).json({ user: session.user });
}

export async function refreshController(
  req: Request,
  res: Response,
): Promise<void> {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  if (typeof rawRefreshToken !== 'string' || rawRefreshToken.length === 0) {
    clearAuthCookies(res);
    throw new AppError(401, 'SESSION_INVALIDE', 'Session absente ou invalide.');
  }

  try {
    const session = await refreshSession(rawRefreshToken);
    setAuthCookies(res, session.accessToken, session.refreshToken);
    res.status(200).json({ user: session.user });
  } catch (error) {
    clearAuthCookies(res);
    throw error;
  }
}

export async function logoutController(
  req: Request,
  res: Response,
): Promise<void> {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  await logout(
    typeof rawRefreshToken === 'string' ? rawRefreshToken : undefined,
  );
  clearAuthCookies(res);

  res.status(200).json({ message: 'Déconnexion réussie.' });
}

export async function meController(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    throw new AppError(401, 'NON_AUTHENTIFIE', 'Authentification requise.');
  }

  const user = await getCurrentUser(req.user.sub);
  res.status(200).json({ user });
}