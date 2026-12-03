import { login, logout, register } from '../services/auth.service.js';
import { SESSION_COOKIE_NAME } from '../middleware/authenticate.js';

const SESSION_DAYS = Math.max(1, Number(process.env.SESSION_TTL_DAYS) || 30);
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
  res.set('Cache-Control', 'no-store');
}

export async function registerHandler(req, res, next) {
  try {
    const session = await register(req.body);
    setSessionCookie(res, session.token);
    return res.status(201).json({ user: session.user });
  } catch (error) {
    return next(error);
  }
}

export async function loginHandler(req, res, next) {
  try {
    const session = await login(req.body);
    setSessionCookie(res, session.token);
    return res.status(200).json({ user: session.user });
  } catch (error) {
    return next(error);
  }
}

export async function logoutHandler(req, res, next) {
  try {
    await logout(req.cookies?.[SESSION_COOKIE_NAME]);
    res.clearCookie(SESSION_COOKIE_NAME, cookieOptions);
    res.set('Cache-Control', 'no-store');
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

export function currentUserHandler(req, res) {
  res.set('Cache-Control', 'no-store');
  return res.status(200).json({ user: req.user });
}
