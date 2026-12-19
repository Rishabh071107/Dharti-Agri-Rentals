import { registerSchema, loginSchema } from './auth.validation.js';
import { registerUser, loginUser, getCurrentUser } from './auth.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

function formatZodErrors(zodError) {
  return zodError.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

export async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, {
        status: 400,
        message: 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    const result = await registerUser(parsed.data);
    return sendSuccess(res, {
      status: 201,
      message: 'Registration successful',
      data: result,
    });
  } catch (err) {
    if (err.status) {
      return sendError(res, { status: err.status, message: err.message, errors: err.errors || [] });
    }
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, {
        status: 400,
        message: 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    const result = await loginUser(parsed.data);
    return sendSuccess(res, {
      status: 200,
      message: 'Login successful',
      data: result,
    });
  } catch (err) {
    if (err.status) {
      return sendError(res, { status: err.status, message: err.message, errors: err.errors || [] });
    }
    return next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.user.id);
    return sendSuccess(res, {
      status: 200,
      message: 'Authenticated user retrieved',
      data: { user },
    });
  } catch (err) {
    if (err.status) {
      return sendError(res, { status: err.status, message: err.message, errors: err.errors || [] });
    }
    return next(err);
  }
}

export function logout(_req, res) {
  return sendSuccess(res, {
    status: 200,
    message: 'Logged out. Please discard the client authentication token.',
    data: null,
  });
}
