import { AppError } from '../utils/app-error.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Request body is invalid.', result.error.flatten()));
    }

    req.body = result.data;
    return next();
  };
}
