import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export function errorHandler(err, _req, res, _next) {
  if (err?.isOperational) {
    return sendError(res, {
      status: err.statusCode || 400,
      message: err.message,
      errors: err.errors || [],
    });
  }

  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return sendError(res, {
      status: 400,
      message: 'Invalid JSON request payload',
    });
  }

  if (err?.code === 'P2002') {
    return sendError(res, {
      status: 409,
      message: 'A record with this unique value already exists',
    });
  }

  if (err?.code === 'P2025') {
    return sendError(res, {
      status: 404,
      message: 'Requested record was not found',
    });
  }

  if (env.nodeEnv !== 'production') {
    console.error('Unhandled server error:', err?.message || err);
  }

  return sendError(res, {
    status: 500,
    message: 'An unexpected server error occurred',
  });
}
