import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { createPaymentController, paymentReturnController } from '../controllers/payment.controller.ts';

export function buildPaymentRouter(): Router {
  const router = Router();
  router.get('/create-payment', asyncHandler(createPaymentController));
  router.get('/payment-return', asyncHandler(paymentReturnController));
  return router;
}
