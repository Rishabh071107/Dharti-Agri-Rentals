import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ALL_ROLES, ROLES } from '../../config/roles.js';
import AppError from '../../utils/AppError.js';
import * as settingsController from './settings.controller.js';
import { SETTINGS_UPLOAD_DIR } from './settings.service.js';
import {
  changePasswordSchema,
  updateAccountSchema,
  updateBusinessSettingsSchema,
  updateNotificationPreferencesSchema,
  updateUserPreferencesSchema,
} from './settings.validation.js';

fs.mkdirSync(SETTINGS_UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, SETTINGS_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const uploadImage = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new AppError('Only JPEG, PNG, and WebP images are allowed', 400));
    }
    return cb(null, true);
  },
});

const router = Router();

// Uploaded logos/avatars can be loaded via <img> tags
router.get('/files/:filename', settingsController.serveUploadedFile);

router.use(authenticate);

// Safe operational/pricing/payment defaults for authenticated modules
router.get('/defaults', authorize(...ALL_ROLES), settingsController.getDefaults);

// Owner-only business settings
router.get('/business', authorize(ROLES.OWNER), settingsController.getBusiness);
router.patch(
  '/business',
  authorize(ROLES.OWNER),
  validate({ body: updateBusinessSettingsSchema }),
  settingsController.updateBusiness
);
router.post(
  '/business/logo',
  authorize(ROLES.OWNER),
  uploadImage.single('logo'),
  settingsController.uploadBusinessLogo
);

// Authenticated user's own account & security
router.get('/account', settingsController.getAccount);
router.patch(
  '/account',
  validate({ body: updateAccountSchema }),
  settingsController.updateAccount
);
router.post(
  '/account/avatar',
  uploadImage.single('avatar'),
  settingsController.uploadAvatar
);
router.post(
  '/account/change-password',
  validate({ body: changePasswordSchema }),
  settingsController.changePassword
);

// Authenticated user's notification & system preferences
router.get('/notifications/preferences', settingsController.getNotificationPreferences);
router.patch(
  '/notifications/preferences',
  validate({ body: updateNotificationPreferencesSchema }),
  settingsController.updateNotificationPreferences
);

router.get('/preferences', settingsController.getUserPreferences);
router.patch(
  '/preferences',
  validate({ body: updateUserPreferencesSchema }),
  settingsController.updateUserPreferences
);

// Owner-only safe system info
router.get('/system-info', authorize(ROLES.OWNER), settingsController.getSystemInfo);

export default router;
