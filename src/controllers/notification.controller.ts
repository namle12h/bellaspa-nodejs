import type { Request, Response } from 'express';
import { createNotification, deleteNotificationsByUser, listNotificationsByUser, markAllNotificationsRead, markNotificationRead } from '../services/notification.service.ts';

export async function createNotificationController(req: Request, res: Response): Promise<void> {
  res.status(201).json(await createNotification(req.body || {}));
}

export async function listNotificationsController(req: Request, res: Response): Promise<void> {
  res.json(await listNotificationsByUser(String(req.params.userId)));
}

export async function markNotificationReadController(req: Request, res: Response): Promise<void> {
  res.json(await markNotificationRead(String(req.params.id)));
}

export async function markAllNotificationsReadController(req: Request, res: Response): Promise<void> {
  await markAllNotificationsRead(String(req.params.userId));
  res.json({ message: 'ok' });
}

export async function deleteNotificationsByUserController(req: Request, res: Response): Promise<void> {
  await deleteNotificationsByUser(String(req.params.userId));
  res.status(204).end();
}
