import { getPrisma } from '../db.js';
import { AppError } from '../utils/app-error.js';
import { verifySessionJwt } from '../utils/session-jwt.js';
import { hashSessionToken } from '../utils/session-token.js';

export const SESSION_COOKIE_NAME = 'manhwa_session';

export async function authenticate(req, _res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (!token) {
      throw new AppError(401, 'UNAUTHENTICATED', 'Sign in to continue.');
    }

    let claims;
    try {
      claims = verifySessionJwt(token);
    } catch {
      throw new AppError(401, 'UNAUTHENTICATED', 'Sign in to continue.');
    }

    if (!claims || typeof claims !== 'object' || typeof claims.sub !== 'string' || typeof claims.sid !== 'string') {
      throw new AppError(401, 'UNAUTHENTICATED', 'Sign in to continue.');
    }

    const session = await getPrisma().authSession.findFirst({
      where: {
        id: claims.sid,
        userId: claims.sub,
        tokenHash: hashSessionToken(token),
        expiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        user: {
          select: { id: true, email: true, displayName: true, role: true, createdAt: true },
        },
      },
    });

    if (!session) {
      throw new AppError(401, 'UNAUTHENTICATED', 'Sign in to continue.');
    }

    req.user = session.user;
    req.authSessionId = session.id;
    return next();
  } catch (error) {
    return next(error);
  }
}
