import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { authorizeSelfOrRoles } from '../middleware/ownership.middleware.js';
import { ROLES } from '../config/roles.js';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

router.get('/owner-only', authenticate, authorize(ROLES.OWNER), (req, res) => {
  return sendSuccess(res, { message: 'Owner access granted', data: { role: req.user.role } });
});

router.get('/manager-area', authenticate, authorize(ROLES.OWNER, ROLES.MANAGER), (req, res) => {
  return sendSuccess(res, { message: 'Manager area access granted', data: { role: req.user.role } });
});

router.get('/operator-area', authenticate, authorize(ROLES.OPERATOR), (req, res) => {
  return sendSuccess(res, { message: 'Operator area access granted', data: { role: req.user.role } });
});

router.get('/farmer-area', authenticate, authorize(ROLES.FARMER), (req, res) => {
  return sendSuccess(res, { message: 'Farmer area access granted', data: { role: req.user.role } });
});

router.get('/mechanic-area', authenticate, authorize(ROLES.MECHANIC), (req, res) => {
  return sendSuccess(res, { message: 'Mechanic area access granted', data: { role: req.user.role } });
});

router.get(
  '/users/:userId/scope',
  authenticate,
  authorizeSelfOrRoles('userId', ROLES.OWNER, ROLES.MANAGER),
  (req, res) => {
    return sendSuccess(res, {
      message: 'Record scope access granted',
      data: { targetUserId: req.params.userId, actorRole: req.user.role },
    });
  }
);

export default router;
