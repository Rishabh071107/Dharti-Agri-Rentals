import { ALL_ROLES } from '../config/roles.js';
import { sendError } from '../utils/apiResponse.js';

export function authorize(...allowedRoles) {
  const validAllowed = allowedRoles.filter((role) => ALL_ROLES.includes(role));

  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, { status: 401, message: 'Authentication is required' });
    }

    if (!ALL_ROLES.includes(req.user.role) || !validAllowed.includes(req.user.role)) {
      return sendError(res, {
        status: 403,
        message: 'You are not authorized to access this resource',
      });
    }

    return next();
  };
}
