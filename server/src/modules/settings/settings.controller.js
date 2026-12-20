import fs from 'node:fs/promises';
import path from 'node:path';
import { sendSuccess } from '../../utils/apiResponse.js';
import AppError from '../../utils/AppError.js';
import * as settingsService from './settings.service.js';

export async function getBusiness(req, res, next) {
  try {
    const settings = await settingsService.getOrCreateBusinessSettings();
    return sendSuccess(res, {
      message: 'Business settings retrieved successfully',
      data: { settings },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateBusiness(req, res, next) {
  try {
    const settings = await settingsService.updateBusinessSettings(req.body, req.user.id);
    return sendSuccess(res, {
      message: 'Business settings updated successfully',
      data: { settings },
    });
  } catch (err) {
    return next(err);
  }
}

export async function uploadBusinessLogo(req, res, next) {
  try {
    const settings = await settingsService.updateBusinessLogo(req.file, req.user.id);
    return sendSuccess(res, {
      message: 'Business logo updated successfully',
      data: { settings },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getDefaults(req, res, next) {
  try {
    const defaults = await settingsService.getPublicOperationalDefaults();
    return sendSuccess(res, {
      message: 'Operational defaults retrieved',
      data: { defaults },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAccount(req, res, next) {
  try {
    const user = await settingsService.getAccountProfile(req.user.id);
    return sendSuccess(res, {
      message: 'Account profile retrieved',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateAccount(req, res, next) {
  try {
    const user = await settingsService.updateAccountProfile(req.user.id, req.body);
    return sendSuccess(res, {
      message: 'Account profile updated successfully',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

export async function uploadAvatar(req, res, next) {
  try {
    const user = await settingsService.updateAccountAvatar(req.user.id, req.file);
    return sendSuccess(res, {
      message: 'Profile picture updated successfully',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    await settingsService.changePassword(req.user.id, req.body);
    return sendSuccess(res, {
      message: 'Password changed successfully',
    });
  } catch (err) {
    return next(err);
  }
}

export async function getNotificationPreferences(req, res, next) {
  try {
    const preferences = await settingsService.getNotificationPreferences(req.user.id);
    return sendSuccess(res, {
      message: 'Notification preferences retrieved',
      data: { preferences },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateNotificationPreferences(req, res, next) {
  try {
    const preferences = await settingsService.updateNotificationPreferences(
      req.user.id,
      req.body.preferences
    );
    return sendSuccess(res, {
      message: 'Notification preferences updated successfully',
      data: { preferences },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getUserPreferences(req, res, next) {
  try {
    const preferences = await settingsService.getUserPreferences(req.user.id);
    return sendSuccess(res, {
      message: 'User preferences retrieved',
      data: { preferences },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateUserPreferences(req, res, next) {
  try {
    const preferences = await settingsService.updateUserPreferences(req.user.id, req.body);
    return sendSuccess(res, {
      message: 'User preferences updated successfully',
      data: { preferences },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getSystemInfo(req, res, next) {
  try {
    const info = await settingsService.getSystemInfo();
    return sendSuccess(res, {
      message: 'System information retrieved',
      data: { info },
    });
  } catch (err) {
    return next(err);
  }
}

export async function serveUploadedFile(req, res, next) {
  try {
    const safeName = path.basename(req.params.filename || '');
    if (!safeName) {
      return next(new AppError('File not found', 404));
    }
    const fullPath = path.join(settingsService.SETTINGS_UPLOAD_DIR, safeName);
    await fs.access(fullPath);
    return res.sendFile(fullPath);
  } catch {
    return next(new AppError('File not found', 404));
  }
}
