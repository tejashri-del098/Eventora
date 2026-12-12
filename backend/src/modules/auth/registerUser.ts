import bcrypt from 'bcryptjs';
import type { AppContext } from '../../context.js';
import { ConflictError } from '../../lib/errors.js';
import type { RegisterInput } from './schemas.js';
import { signToken, toUserDto } from './tokens.js';

const BCRYPT_ROUNDS = 10;

/** Registers a new attendee. Self-registration can never create an admin. */
export async function registerUser(ctx: AppContext, input: RegisterInput) {
  const existing = await ctx.db.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ConflictError('EMAIL_TAKEN', 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await ctx.db.user.create({
    data: { name: input.name, email: input.email, passwordHash, role: 'USER' },
  });
  return { token: signToken(user), user: toUserDto(user) };
}
