import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { authenticate, requireRole } from '../middlewares/auth.middleware.ts';
import {
  createOrderController,
  getOrderByTxnRefController,
  listAllOrdersController,
  listCustomerOrdersController,
} from '../controllers/order.controller.ts';

export function buildOrdersRouter(): Router {
  const router = Router();
  router.post('/', authenticate(), asyncHandler(createOrderController));
  router.get('/', authenticate(), asyncHandler(listCustomerOrdersController));
  router.get('/all', requireRole('ADMIN', 'STAFF'), asyncHandler(listAllOrdersController));
  router.get('/:txnRef', authenticate(), asyncHandler(getOrderByTxnRefController));
  return router;
}
