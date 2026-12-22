import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { COOKIE_NAME, setAuthCookie } from '../middleware/auth.js';
import { conflict, unauthorized } from '../utils/errors.js';
import { publicUser } from '../utils/serializers.js';

export async function register(req, res) {
  const { name, email, password, phone } = req.body;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw conflict('EMAIL_EXISTS', 'An account with this email already exists. Please log in.');
  const user = await prisma.user.create({
    data: {
      name, email, phone: phone || null,
      passwordHash: await bcrypt.hash(password, 10),
      role: 'CUSTOMER', // never from the request — admin is seed-only
    },
  });
  setAuthCookie(res, user);
  res.status(201).json({ data: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  // Same message either way — do not reveal whether the email exists.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw unauthorized('Email or password is incorrect.');
  }
  setAuthCookie(res, user);
  res.json({ data: publicUser(user) });
}

export async function logout(_req, res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  res.status(204).send();
}
