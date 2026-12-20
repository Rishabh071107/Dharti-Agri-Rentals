import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  avatarUrl: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
};

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, { status: 401, message: 'Authentication token is required' });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return sendError(res, { status: 401, message: 'Authentication token is required' });
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      return sendError(res, { status: 401, message: 'Invalid or expired authentication token' });
    }

    if (!payload?.sub) {
      return sendError(res, { status: 401, message: 'Invalid authentication token claims' });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: SAFE_USER_SELECT,
    });

    if (!user || !user.isActive) {
      return sendError(res, { status: 401, message: 'User account is inactive or not found' });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}
