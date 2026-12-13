import { withTransaction } from '../db/connection.js';
import {
  createRefreshToken,
  findRefreshTokenByHash,
  findRefreshTokenByHashForUpdate,
  findUserByEmail,
  findUserById,
  markRefreshTokenUsed,
  revokeAllUserRefreshTokens,
  revokeTokenFamily,
} from '../repositories/auth.repository.js';
import { AppError } from '../shared/errors/app-error.js';
import type { AuthUser, UtilisateurRow } from '../shared/types/auth.types.js';
import {
  REFRESH_TOKEN_TTL_MS,
  generateRefreshToken,
  generateTokenFamily,
  hashToken,
  signAccessToken,
  verifyPassword,
} from '../shared/utils/crypto.utils.js';
import type { LoginInput } from '../validation/auth.schema.js';

export interface AuthSessionResult {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

type RefreshTransactionResult =
  | { status: 'NOT_FOUND' }
  | { status: 'REUSED' }
  | { status: 'EXPIRED' }
  | { status: 'INACTIVE_USER' }
  | { status: 'OK'; session: AuthSessionResult };

function toAuthUser(row: UtilisateurRow): AuthUser {
  return {
    id: row.id,
    email: row.email,
    niveauRole: row.niveau_role,
    estTresorier: row.est_tresorier,
  };
}

export async function login(input: LoginInput): Promise<AuthSessionResult> {
  const userRow = await findUserByEmail(input.email);

  if (!userRow) {
    throw new AppError(
      401,
      'IDENTIFIANTS_INVALIDES',
      'Email ou mot de passe incorrect.',
    );
  }

  const passwordValid = await verifyPassword(
    userRow.mot_de_passe_hash,
    input.motDePasse,
  );

  if (!passwordValid) {
    throw new AppError(
      401,
      'IDENTIFIANTS_INVALIDES',
      'Email ou mot de passe incorrect.',
    );
  }

  if (!userRow.est_actif) {
    throw new AppError(403, 'COMPTE_DESACTIVE', 'Ce compte est désactivé.');
  }

  const rawRefreshToken = generateRefreshToken();
  const famille = generateTokenFamily();
  const dateExpiration = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  await createRefreshToken({
    utilisateurId: userRow.id,
    empreinteHash: hashToken(rawRefreshToken),
    famille,
    dateExpiration,
  });

  const accessToken = signAccessToken({
    sub: userRow.id,
    niveauRole: userRow.niveau_role,
    estTresorier: userRow.est_tresorier,
  });

  return {
    user: toAuthUser(userRow),
    accessToken,
    refreshToken: rawRefreshToken,
  };
}

export async function refreshSession(
  rawRefreshToken: string,
): Promise<AuthSessionResult> {
  const empreinteHash = hashToken(rawRefreshToken);

  const txResult = await withTransaction<RefreshTransactionResult>(
    async (client) => {
      const tokenRow = await findRefreshTokenByHashForUpdate(
        empreinteHash,
        client,
      );

      if (!tokenRow) {
        return { status: 'NOT_FOUND' };
      }
      // Si un token a déjà été utilisé ou révoqué, ça signifie qu'il a été volé
      // donc on révoque toute la famille avant de commiter.
      if (tokenRow.date_utilisation !== null || tokenRow.date_revocation !== null) {
        await revokeTokenFamily(tokenRow.famille, client);
        return { status: 'REUSED' };
      }

      if (new Date(tokenRow.date_expiration).getTime() <= Date.now()) {
        return { status: 'EXPIRED' };
      }

      const userRow = await findUserById(tokenRow.utilisateur_id, client);

      if (!userRow || !userRow.est_actif) {
        await revokeAllUserRefreshTokens(tokenRow.utilisateur_id, client);
        return { status: 'INACTIVE_USER' };
      }

      await markRefreshTokenUsed(tokenRow.id, client);

      const newRawRefreshToken = generateRefreshToken();
      const dateExpiration = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

      await createRefreshToken(
        {
          utilisateurId: userRow.id,
          empreinteHash: hashToken(newRawRefreshToken),
          famille: tokenRow.famille,
          dateExpiration,
        },
        client,
      );

      const accessToken = signAccessToken({
        sub: userRow.id,
        niveauRole: userRow.niveau_role,
        estTresorier: userRow.est_tresorier,
      });

      return {
        status: 'OK',
        session: {
          user: toAuthUser(userRow),
          accessToken,
          refreshToken: newRawRefreshToken,
        },
      };
    },
  );

  switch (txResult.status) {
    case 'NOT_FOUND':
    case 'REUSED':
      throw new AppError(
        401,
        'SESSION_INVALIDE',
        'Session invalide, veuillez vous reconnecter.',
      );
    case 'EXPIRED':
      throw new AppError(
        401,
        'SESSION_EXPIREE',
        'Session expirée, veuillez vous reconnecter.',
      );
    case 'INACTIVE_USER':
      throw new AppError(403, 'COMPTE_DESACTIVE', 'Ce compte est désactivé.');
    case 'OK':
      return txResult.session;
  }
}

export async function logout(rawRefreshToken?: string): Promise<void> {
  if (!rawRefreshToken) {
    return;
  }

  const tokenRow = await findRefreshTokenByHash(hashToken(rawRefreshToken));
  if (tokenRow) {
    await revokeTokenFamily(tokenRow.famille);
  }
}

export async function getCurrentUser(userId: number): Promise<AuthUser> {
  const userRow = await findUserById(userId);

  if (!userRow || !userRow.est_actif) {
    throw new AppError(401, 'SESSION_INVALIDE', 'Session invalide.');
  }

  return toAuthUser(userRow);
}