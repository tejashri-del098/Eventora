import bcrypt from 'bcryptjs';
import type { AppContext } from '../../context.js';
import { UnauthorizedError } from '../../lib/errors.js';
import type { LoginInput } from './schemas.js';
import { signToken, toUserDto } from './tokens.js';

const INVALID = () => new UnauthorizedError('Email or password is incorrect.', 'INVALID_CREDENTIALS');

/** Verifies credentials. Unknown emails and wrong passwords fail identically. */
export async function loginUser(ctx: AppContext, input: LoginInput) {
  const user = await ctx.db.user.findUnique({ where: { email: input.email } });
  if (!user) throw INVALID();

  const matches = await bcrypt.compare(input.password, user.passwordHash);
  if (!matches) throw INVALID();

  return { token: signToken(user), user: toUserDto(user) };
}
