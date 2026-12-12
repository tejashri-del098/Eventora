import jwt from 'jsonwebtoken';
import type { User } from '@prisma/client';
import { env } from '../../config/env.js';

export type Role = 'USER' | 'ADMIN';

export type UserDto = { id: string; name: string; email: string; role: Role };

/** Public view of a user — never exposes the password hash. */
export function toUserDto(user: User): UserDto {
  return { id: user.id, name: user.name, email: user.email, role: user.role as Role };
}

/** Signs a JWT whose subject is the user id. */
export function signToken(user: Pick<User, 'id' | 'role'>): string {
  return jwt.sign({ role: user.role }, process.env.JWT_SECRET ?? env.jwtSecret, {
    subject: user.id,
    expiresIn: env.jwtExpiresIn,
  });
}

/** Returns the user id from a valid token, or null when invalid/expired. */
export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET ?? env.jwtSecret);
    return typeof payload === 'object' && typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}
