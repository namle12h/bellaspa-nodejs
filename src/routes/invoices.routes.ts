import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { authenticate, requireRole } from '../middlewares/auth.middleware.ts';
import {
  createInvoiceController,
  getInvoiceByTxnRefController,
  listInvoicesByCustomerController,
  listInvoicesByStaffController,
  listInvoicesController,
} from '../controllers/invoice.controller.ts';

export function buildInvoicesRouter(): Router {
  const router = Router();
  router.post('/', requireRole('ADMIN', 'STAFF'), asyncHandler(createInvoiceController));
  router.get('/', requireRole('ADMIN', 'STAFF'), asyncHandler(listInvoicesController));
  router.get('/customer/:customerId', authenticate(), asyncHandler(listInvoicesByCustomerController));
  router.get('/staff/:staffId', requireRole('ADMIN', 'STAFF'), asyncHandler(listInvoicesByStaffController));
  router.get('/:txnRef', authenticate(), asyncHandler(getInvoiceByTxnRefController));
  return router;
}
