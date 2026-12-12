import type { Request, RequestHandler } from 'express';
import type { AppContext } from '../context.js';
import { ForbiddenError, UnauthorizedError } from '../lib/errors.js';
import { toUserDto, verifyToken, type UserDto } from '../modules/auth/tokens.js';

/** Returns the authenticated user set by `requireAuth`. */
export function currentUser(req: Request): UserDto {
  const user = (req as Request & { user?: UserDto }).user;
  if (!user) throw new UnauthorizedError();
  return user;
}

/**
 * Verifies the Bearer token and loads the user from the database, so a deleted
 * user or a changed role takes effect immediately.
 */
export function requireAuth(ctx: AppContext): RequestHandler {
  return async (req, _res, next) => {
    const header = req.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedError();

    const userId = verifyToken(token);
    if (!userId) throw new UnauthorizedError('Your session has expired. Please log in again.');

    const user = await ctx.db.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedError('Your session has expired. Please log in again.');

    (req as Request & { user?: UserDto }).user = toUserDto(user);
    next();
  };
}

/** Must run after `requireAuth`. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (currentUser(req).role !== 'ADMIN') {
    throw new ForbiddenError('Only admins can do that.');
  }
  next();
};
