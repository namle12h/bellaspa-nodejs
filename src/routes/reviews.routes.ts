import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { requireRole } from '../middlewares/auth.middleware.ts';
import { upload } from '../middlewares/upload.middleware.ts';
import {
  approveReviewController,
  createReviewController,
  deleteReviewController,
  listReviewsController,
  updateReviewController,
} from '../controllers/review.controller.ts';

export function buildReviewsRouter(): Router {
  const router = Router();
  router.get('/', asyncHandler(listReviewsController));
  router.put('/:id', requireRole('ADMIN', 'STAFF', 'CUSTOMER'), asyncHandler(updateReviewController));
  router.patch('/:id/approve', requireRole('ADMIN', 'STAFF'), asyncHandler(approveReviewController));
  router.delete('/:id', requireRole('ADMIN', 'STAFF', 'CUSTOMER'), asyncHandler(deleteReviewController));
  router.post('/', upload.single('file'), asyncHandler(createReviewController));
  return router;
}
