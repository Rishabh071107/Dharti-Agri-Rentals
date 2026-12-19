export function sendSuccess(res, { status = 200, message = 'Operation successful', data = null } = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
}

export function sendError(res, { status = 400, message = 'Request failed', errors = [] } = {}) {
  return res.status(status).json({
    success: false,
    message,
    errors,
  });
}
