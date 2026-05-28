import type { Request, Response } from 'express';

export function homeController(req: Request, res: Response): void {
  res.type('html').send('<!doctype html><html><head><meta charset="utf-8"><title>Springweb Node</title></head><body><h1>Springweb Node API</h1><p>Server is running.</p></body></html>');
}

export function healthController(req: Request, res: Response): void {
  res.json({ ok: true, time: new Date().toISOString() });
}
