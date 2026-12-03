import { AppError } from '../utils/app-error.js';

export function validateParams(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Path parameters are invalid.', result.error.flatten()));
    }

    req.validatedParams = result.data;
    return next();
  };
}
