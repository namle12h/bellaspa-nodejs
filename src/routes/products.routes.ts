import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { requireRole } from '../middlewares/auth.middleware.ts';
import { upload } from '../middlewares/upload.middleware.ts';
import {
  createProductController,
  createProductDetailsController,
  deleteProductController,
  deleteProductDetailsController,
  getProductController,
  getProductDetailsController,
  listProductsController,
  updateProductController,
} from '../controllers/product.controller.ts';

export function buildProductsRouter(): Router {
  const router = Router();
  router.get('/', asyncHandler(listProductsController));
  router.get('/:id', asyncHandler(getProductController));
  router.post('/', requireRole('ADMIN'), upload.single('image'), asyncHandler(createProductController));
  router.put('/:id', requireRole('ADMIN'), upload.single('image'), asyncHandler(updateProductController));
  router.delete('/:id', requireRole('ADMIN'), asyncHandler(deleteProductController));

  const details = Router({ mergeParams: true });
  details.get('/', asyncHandler(getProductDetailsController));
  details.post('/', requireRole('ADMIN'), asyncHandler(createProductDetailsController));
  details.delete('/', requireRole('ADMIN'), asyncHandler(deleteProductDetailsController));

  router.use('/:productId/details', details);
  return router;
}
