import type { Request, Response } from 'express';
import { AppError } from '../lib/http.ts';
import type { AuthRequest } from '../middlewares/auth.middleware.ts';
import { parseJsonMaybe } from '../services/shared.ts';
import {
  addSectionItem,
  addServiceProductUsage,
  createService,
  deleteService,
  deleteServiceProductUsage,
  getService,
  getServiceSection,
  listServiceProducts,
  listServices,
  updateService,
  uploadServiceImage,
} from '../services/service.service.ts';

export async function listServicesController(req: Request, res: Response): Promise<void> {
  res.json(await listServices());
}

export async function getServiceController(req: Request, res: Response): Promise<void> {
  const service = await getService(String(req.params.id));
  if (!service) {
    throw new AppError(`Service not found with id ${req.params.id}`, 404);
  }
  res.json(service);
}

export async function createServiceController(req: Request, res: Response): Promise<void> {
  res.status(201).json(await createService(req.body || {}));
}

export async function createServiceWithImageController(req: Request, res: Response): Promise<void> {
  const service = parseJsonMaybe<Record<string, unknown>>(req.body.service, req.body.service || {});
  if (req.file) {
    service.imageUrl = await uploadServiceImage(req.file);
  }
  res.status(201).json(await createService(service));
}

export async function updateServiceWithImageController(req: Request, res: Response): Promise<void> {
  const service = parseJsonMaybe<Record<string, unknown>>(req.body.service, req.body.service || {});
  if (req.file) {
    service.imageUrl = await uploadServiceImage(req.file);
  }
  res.json(await updateService(String(req.params.id), service));
}

export async function updateServiceController(req: Request, res: Response): Promise<void> {
  res.json(await updateService(String(req.params.id), req.body || {}));
}

export async function deleteServiceController(req: Request, res: Response): Promise<void> {
  await deleteService(String(req.params.id));
  res.json({ message: `Service with ID ${req.params.id} has been deleted` });
}

export async function listServiceSectionsController(req: Request, res: Response): Promise<void> {
  const service = await getService(String(req.params.id));
  res.json(service?.sections || []);
}

export async function addServiceSectionController(req: Request, res: Response): Promise<void> {
  const item = await addSectionItem(String(req.params.id), String(req.params.type), req.body || {}, req.files as any);
  res.status(201).json(item);
}

export async function getServiceSectionController(req: Request, res: Response): Promise<void> {
  const service = await getService(String(req.params.id));
  res.json(getServiceSection(service, String(req.params.type)));
}

export async function listServiceProductsController(req: Request, res: Response): Promise<void> {
  res.json(await listServiceProducts(String(req.params.serviceId)));
}

export async function addServiceProductController(req: Request, res: Response): Promise<void> {
  res.status(201).json(await addServiceProductUsage(String(req.params.serviceId), req.body || {}));
}

export async function deleteServiceProductController(req: Request, res: Response): Promise<void> {
  await deleteServiceProductUsage(String(req.params.serviceId), String(req.params.id));
  res.status(204).end();
}
