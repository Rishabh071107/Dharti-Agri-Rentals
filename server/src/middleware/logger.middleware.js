import { env } from '../config/env.js';

export function requestLogger(req, res, next) {
  if (env.nodeEnv === 'test') {
    return next();
  }

  const start = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`);
  });

  return next();
}
