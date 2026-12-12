import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

/** Validates and replaces `req.body` with the parsed value; ZodErrors reach the error handler. */
export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
}

/** Validates the query string and exposes the parsed value as `res.locals.query`. */
export function validateQuery(schema: ZodType): RequestHandler {
  return (req, res, next) => {
    res.locals.query = schema.parse(req.query);
    next();
  };
}
