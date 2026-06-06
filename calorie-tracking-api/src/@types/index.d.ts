import type { JwtUser } from '../domain/jwt-user.js';

declare global {
  namespace Express {
    interface Request {
      user?: JwtUser;
    }
  }
}
