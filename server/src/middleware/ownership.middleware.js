import { sendError } from '../utils/apiResponse.js';

export function authorizeSelfOrRoles(paramKey = 'userId', ...elevatedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, { status: 401, message: 'Authentication is required' });
    }

    const targetId = req.params?.[paramKey];
    if (!targetId) {
      return sendError(res, { status: 400, message: `Missing route parameter: ${paramKey}` });
    }

    if (req.user.id === targetId || elevatedRoles.includes(req.user.role)) {
      return next();
    }

    return sendError(res, {
      status: 403,
      message: 'You do not have permission to access another user record',
    });
  };
}
