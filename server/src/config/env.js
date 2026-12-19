import dotenv from 'dotenv';

dotenv.config();

const rawClientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: rawClientUrl,
  clientUrls: rawClientUrl
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV !== 'production' ? 'dharti-dev-jwt-secret-change-in-prod' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
};
