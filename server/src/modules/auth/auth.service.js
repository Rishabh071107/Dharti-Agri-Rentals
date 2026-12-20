import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { SAFE_USER_SELECT } from '../../middleware/auth.middleware.js';

const SALT_ROUNDS = 10;

function createAppError(message, status = 400, errors = []) {
  const err = new Error(message);
  err.status = status;
  err.errors = errors;
  return err;
}

function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function registerUser({ name, email, phone, password, role }) {
  if (role && role !== 'FARMER') {
    throw createAppError('Public registration is only permitted for FARMER accounts', 403);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw createAppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      passwordHash,
      role: 'FARMER',
      isActive: true,
    },
    select: SAFE_USER_SELECT,
  });

  const token = signAuthToken(user);
  return { user, token };
}

export async function loginUser({ email, password }) {
  const userWithHash = await prisma.user.findUnique({
    where: { email },
  });

  if (!userWithHash) {
    throw createAppError('Invalid email or password', 401);
  }

  if (!userWithHash.isActive) {
    throw createAppError('Account is deactivated. Please contact an administrator.', 403);
  }

  const passwordMatches = await bcrypt.compare(password, userWithHash.passwordHash);
  if (!passwordMatches) {
    throw createAppError('Invalid email or password', 401);
  }

  const updatedUser = await prisma.user.update({
    where: { id: userWithHash.id },
    data: { lastLoginAt: new Date() },
  });

  const { passwordHash: _removed, ...safeUser } = updatedUser;
  const token = signAuthToken(safeUser);
  return { user: safeUser, token };
}

export async function getCurrentUser(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: SAFE_USER_SELECT,
  });

  if (!user || !user.isActive) {
    throw createAppError('User not found or inactive', 404);
  }

  return user;
}
