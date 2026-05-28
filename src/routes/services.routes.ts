import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { requireRole } from '../middlewares/auth.middleware.ts';
import { upload } from '../middlewares/upload.middleware.ts';
import {
  addServiceProductController,
  addServiceSectionController,
  createServiceController,
  createServiceWithImageController,
  deleteServiceController,
  deleteServiceProductController,
  getServiceController,
  getServiceSectionController,
  listServiceProductsController,
  listServiceSectionsController,
  listServicesController,
  updateServiceController,
  updateServiceWithImageController,
} from '../controllers/service.controller.ts';

export function buildServicesRouter(): Router {
  const router = Router();
  router.get('/', asyncHandler(listServicesController));
  router.get('/:id', asyncHandler(getServiceController));
  router.post('/', requireRole('ADMIN'), asyncHandler(createServiceController));
  router.post('/with-image', requireRole('ADMIN'), upload.single('file'), asyncHandler(createServiceWithImageController));
  router.put('/:id/with-image', requireRole('ADMIN'), upload.single('file'), asyncHandler(updateServiceWithImageController));
  router.put('/:id', requireRole('ADMIN'), asyncHandler(updateServiceController));
  router.delete('/:id', requireRole('ADMIN'), asyncHandler(deleteServiceController));
  router.get('/:id/sections', asyncHandler(listServiceSectionsController));
  router.post(
    '/:id/sections/:type',
    requireRole('ADMIN'),
    upload.fields([
      { name: 'file', maxCount: 1 },
      { name: 'beforeImage', maxCount: 1 },
      { name: 'afterImage', maxCount: 1 },
    ]),
    asyncHandler(addServiceSectionController)
  );
  router.get('/:id/sections/:type', asyncHandler(getServiceSectionController));
  router.get('/:serviceId/products', asyncHandler(listServiceProductsController));
  router.post('/:serviceId/products', requireRole('ADMIN'), asyncHandler(addServiceProductController));
  router.delete('/:serviceId/products/:id', requireRole('ADMIN'), asyncHandler(deleteServiceProductController));
  return router;
}
