import { AppError } from '../utils/app-error.js';

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'ADMIN') {
    return next(new AppError(403, 'ADMIN_REQUIRED', 'Administrator access is required.'));
  }
  return next();
}
