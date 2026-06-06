import type { NextFunction, Request, Response } from 'express';

import { ForbiddenError } from '../domain/api-error.js';

export default function roleAccess(roles: Array<'user' | 'admin'>) {
  return function (req: Request, res: Response, next: NextFunction) {
    const { role } = req.user!;
    if (roles.includes(role)) {
      next();
    } else {
      throw new ForbiddenError();
    }
  };
}
