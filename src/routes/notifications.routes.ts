import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { authenticate, requireRole } from '../middlewares/auth.middleware.ts';
import {
  createNotificationController,
  deleteNotificationsByUserController,
  listNotificationsController,
  markAllNotificationsReadController,
  markNotificationReadController,
} from '../controllers/notification.controller.ts';

export function buildNotificationsRouter(): Router {
  const router = Router();
  router.post('/', requireRole('ADMIN', 'STAFF'), asyncHandler(createNotificationController));
  router.get('/:userId', authenticate(), asyncHandler(listNotificationsController));
  router.put('/:id/read', authenticate(), asyncHandler(markNotificationReadController));
  router.put('/user/:userId/read-all', authenticate(), asyncHandler(markAllNotificationsReadController));
  router.put('/user/:userId', authenticate(), asyncHandler(deleteNotificationsByUserController));
  return router;
}
