import { jwtVerify, SignJWT } from 'jose';

import config from '../config/config.js';
import * as userRepository from '../repositories/user-repository.js';
import {
  NotFoundError,
  UnauthorizedError,
} from '../domain/api-error.js';
import type { JwtUser } from '../domain/jwt-user.js';
import { getLogger } from '../config/logger.js';

const secret = new TextEncoder().encode(config.jwtSecret);
const expirationTime = config.jwtExpirationTime;
const authLogger = getLogger({ module: 'auth-service' });

export async function generateToken(
  username: string,
): Promise<string> {
  const user = await userRepository.getUser(username);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  const payload = {
    sub: user.id,
    username: user.username,
    role: user.role,
  } satisfies JwtUser;

  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expirationTime)
    .sign(secret);

  return token;
}

export async function verifyToken(token: string): Promise<JwtUser> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as JwtUser;
  } catch (error: unknown) {
    if (error instanceof Error) {
      authLogger.debug(error.message);
    }
    throw new UnauthorizedError(
      'Invalid or expired authorization token',
    );
  }
}
