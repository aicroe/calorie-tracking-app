import type { NextFunction, Request, Response } from 'express';

import { UnauthorizedError } from '../domain/api-error.js';
import * as authService from '../services/auth-service.js';
import * as userService from '../services/user-service.js';

export default async function auth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.header('Authorization') ?? '';
  const [, token] = /^Bearer (.*)$/.exec(authHeader) ?? [, null];

  if (!token) {
    throw new UnauthorizedError('Missing authorization token');
  }

  const user = await authService.verifyToken(token);
  await userService.validateExists(user.sub);

  req.user = user;

  next();
}
