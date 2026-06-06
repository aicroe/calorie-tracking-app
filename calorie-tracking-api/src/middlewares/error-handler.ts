import type { NextFunction, Request, Response } from 'express';
import * as z from 'zod';

import { ApiError } from '../domain/api-error.js';

export default function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (error instanceof z.ZodError) {
    req.log.error(error.message);
    res.status(400).json({ error: z.prettifyError(error) });
  } else if (error instanceof SyntaxError) {
    req.log.error(error.stack);
    res.status(400).json({ error: error.message });
  } else if (error instanceof ApiError) {
    req.log.error(error.message);
    res.status(error.status).json({ error: error.message });
  } else {
    req.log.error(error.stack);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
