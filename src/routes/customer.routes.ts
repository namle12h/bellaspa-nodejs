import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { authenticate, requireRole } from '../middlewares/auth.middleware.ts';
import {
  createCustomerController,
  customerProfileController,
  deleteCustomerController,
  getCustomerController,
  listCustomersController,
  updateCustomerController,
} from '../controllers/user.controller.ts';

export function buildCustomerRouter(): Router {
  const router = Router();
  router.get('/profile', authenticate(), asyncHandler(customerProfileController));
  router.post('/', requireRole('ADMIN'), asyncHandler(createCustomerController));
  router.put('/:id', requireRole('ADMIN', 'CUSTOMER'), asyncHandler(updateCustomerController));
  router.delete('/:id', requireRole('ADMIN'), asyncHandler(deleteCustomerController));
  router.get('/:id', requireRole('ADMIN', 'STAFF'), asyncHandler(getCustomerController));
  router.get('/', requireRole('ADMIN', 'STAFF'), asyncHandler(listCustomersController));
  return router;
}
