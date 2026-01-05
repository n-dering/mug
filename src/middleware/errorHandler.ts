import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err.isJoi) {
    return res.status(400).json({ error: 'ValidationError', details: err.details });
  }
  const status = err.status || 500;
  res.status(status).json({ error: err.name || 'ServerError', message: err.message || 'Internal Server Error' });
}
