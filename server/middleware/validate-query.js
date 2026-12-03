import { AppError } from '../utils/app-error.js';

export function validateQuery(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Query parameters are invalid.', result.error.flatten()));
    }

    req.validatedQuery = result.data;
    return next();
  };
}
