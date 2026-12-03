import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getPrisma } from '../db.js';
import { AppError } from '../utils/app-error.js';
import { signSessionJwt } from '../utils/session-jwt.js';
import { hashSessionToken } from '../utils/session-token.js';

const PASSWORD_HASH_ROUNDS = 12;
const SESSION_DAYS = Math.max(1, Number(process.env.SESSION_TTL_DAYS) || 30);
const safeUserSelect = {
  id: true,
  email: true,
  displayName: true,
  role: true,
  createdAt: true,
};

async function createSession(userId) {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const token = signSessionJwt({
    userId,
    sessionId,
    expiresInSeconds: SESSION_DAYS * 24 * 60 * 60,
  });

  await getPrisma().authSession.create({
    data: { id: sessionId, userId, tokenHash: hashSessionToken(token), expiresAt },
  });

  return { token, expiresAt };
}

export async function register({ email, password, displayName }) {
  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);

  let user;
  try {
    user = await getPrisma().user.create({
      data: { email, passwordHash, displayName },
      select: safeUserSelect,
    });
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError(409, 'EMAIL_IN_USE', 'An account with this email already exists.');
    }
    throw error;
  }

  const session = await createSession(user.id);
  return { user, ...session };
}

export async function login({ email, password }) {
  const user = await getPrisma().user.findUnique({
    where: { email },
    select: { ...safeUserSelect, passwordHash: true },
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }

  const { passwordHash: _passwordHash, ...safeUser } = user;
  const session = await createSession(user.id);
  return { user: safeUser, ...session };
}

export async function logout(token) {
  if (!token) return;

  await getPrisma().authSession.deleteMany({
    where: { tokenHash: hashSessionToken(token) },
  });
}
