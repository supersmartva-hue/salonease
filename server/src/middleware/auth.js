import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { unauthorized, forbidden } from '../utils/errors.js';

export const COOKIE_NAME = 'salonease_token';

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET || 'dev-only-secret-change-me',
    { expiresIn: '7d' },
  );
}

export function setAuthCookie(res, user) {
  res.cookie(COOKIE_NAME, signToken(user), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

async function userFromRequest(req) {
  const bearer = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  const token = req.cookies?.[COOKIE_NAME] || bearer;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-only-secret-change-me');
    return await prisma.user.findUnique({ where: { id: payload.sub } });
  } catch {
    return null;
  }
}

// Attaches req.user when logged in; never blocks (guest booking uses this).
export async function optionalAuth(req, _res, next) {
  try { req.user = await userFromRequest(req); } catch { req.user = null; }
  next();
}

export async function requireAuth(req, _res, next) {
  try {
    req.user = await userFromRequest(req);
    if (!req.user) return next(unauthorized());
    next();
  } catch (err) { next(err); }
}

export function requireAdmin(req, _res, next) {
  if (!req.user) return next(unauthorized());
  if (req.user.role !== 'ADMIN') return next(forbidden('Only the salon owner can do this.'));
  next();
}
