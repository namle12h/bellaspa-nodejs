import type { NextFunction, Request, Response } from 'express';

export function notFound(req: Request, res: Response): void {
  res.status(404).json({ error: 'Not found' });
}

export function errorHandler(error: unknown, req: Request, res: Response, next: NextFunction): void {
  const err = error as { status?: number; message?: string };
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
}
