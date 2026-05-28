import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { authenticate, requireRole } from '../middlewares/auth.middleware.ts';
import {
  createStaffController,
  deleteStaffController,
  getStaffController,
  listStaffController,
  meController,
  updateStaffController,
} from '../controllers/user.controller.ts';

export function buildStaffRouter(): Router {
  const router = Router();
  router.get('/me', authenticate(), asyncHandler(meController));
  router.get('/', requireRole('ADMIN'), asyncHandler(listStaffController));
  router.get('/:id', requireRole('ADMIN'), asyncHandler(getStaffController));
  router.post('/', requireRole('ADMIN'), asyncHandler(createStaffController));
  router.put('/:id', requireRole('ADMIN'), asyncHandler(updateStaffController));
  router.delete('/:id', requireRole('ADMIN'), asyncHandler(deleteStaffController));
  return router;
}
