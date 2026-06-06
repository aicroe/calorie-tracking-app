import type { Request, Response } from 'express';
import z from 'zod';

import * as authService from '../services/auth-service.js';

export async function generateToken(req: Request, res: Response) {
  const { username } = z
    .object({
      username: z.string().trim(),
    })
    .parse(req.body);

  const token = await authService.generateToken(username);

  return res.status(200).send({ token });
}
