import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import {
  cancelAppointmentController,
  changePasswordController,
  loginController,
  logoutController,
  myAppointmentsController,
  profileController,
  refreshTokenController,
  registerController,
  updateProfileController,
} from '../controllers/auth.controller.ts';

export function buildAuthRouter(): Router {
  const router = Router();
  router.post('/register', asyncHandler(registerController));
  router.post('/login', asyncHandler(loginController));
  router.get('/get-profile', authenticate(), asyncHandler(profileController));
  router.put('/update-profile', authenticate(), asyncHandler(updateProfileController));
  router.put('/change-password', authenticate(), asyncHandler(changePasswordController));
  router.post('/refresh-token', asyncHandler(refreshTokenController));
  router.post('/logout', authenticate(), asyncHandler(logoutController));
  router.get('/my-appointments', authenticate(), asyncHandler(myAppointmentsController));
  router.put('/cancel-appointment/:id', authenticate(), asyncHandler(cancelAppointmentController));
  return router;
}
