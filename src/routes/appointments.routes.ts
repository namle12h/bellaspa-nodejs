import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { authenticate, requireRole } from '../middlewares/auth.middleware.ts';
import {
  createPublicAppointmentController,
  deleteAppointmentController,
  getAppointmentController,
  listAppointmentsController,
  updateAppointmentController,
} from '../controllers/appointment.controller.ts';

export function buildAppointmentsRouter(): Router {
  const router = Router();
  router.get('/', requireRole('ADMIN', 'STAFF'), asyncHandler(listAppointmentsController));
  router.get('/:id', authenticate(), asyncHandler(getAppointmentController));
  router.post('/public', asyncHandler(createPublicAppointmentController));
  router.put('/:id', requireRole('ADMIN', 'STAFF', 'CUSTOMER'), asyncHandler(updateAppointmentController));
  router.delete('/:id', requireRole('ADMIN'), asyncHandler(deleteAppointmentController));
  return router;
}
