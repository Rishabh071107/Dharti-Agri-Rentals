import { sendError } from '../utils/apiResponse.js';

function formatZodIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

export function validate({ body, params, query } = {}) {
  return (req, res, next) => {
    const errors = [];

    if (body) {
      const result = body.safeParse(req.body);
      if (!result.success) {
        errors.push(...formatZodIssues(result.error.issues));
      } else {
        req.body = result.data;
      }
    }

    if (params) {
      const result = params.safeParse(req.params);
      if (!result.success) {
        errors.push(...formatZodIssues(result.error.issues));
      } else {
        req.params = result.data;
      }
    }

    if (query) {
      const result = query.safeParse(req.query);
      if (!result.success) {
        errors.push(...formatZodIssues(result.error.issues));
      } else {
        req.validatedQuery = result.data;
      }
    }

    if (errors.length > 0) {
      return sendError(res, {
        status: 400,
        message: 'Validation failed',
        errors,
      });
    }

    return next();
  };
}
