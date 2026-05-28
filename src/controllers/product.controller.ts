import type { Request, Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.ts';
import { AppError } from '../lib/http.ts';
import { parseJsonMaybe } from '../services/shared.ts';
import {
  createProduct,
  deleteProduct,
  deleteProductDetails,
  getProduct,
  getProductDetails,
  listProducts,
  setProductDetails,
  updateProduct,
} from '../services/product.service.ts';

export async function listProductsController(req: Request, res: Response): Promise<void> {
  const page = Array.isArray(req.query.page) ? req.query.page[0] : req.query.page;
  const limit = Array.isArray(req.query.limit) ? req.query.limit[0] : req.query.limit;
  res.json(await listProducts(Number(page || 1), Number(limit || 10)));
}

export async function getProductController(req: Request, res: Response): Promise<void> {
  const product = await getProduct(String(req.params.id));
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  res.json(product);
}

export async function createProductController(req: AuthRequest, res: Response): Promise<void> {
  const body = parseJsonMaybe<Record<string, unknown>>(req.body.product, req.body.product || req.body || {});
  res.status(201).json(await createProduct(body, req.file || null, req.user || null));
}

export async function updateProductController(req: AuthRequest, res: Response): Promise<void> {
  const body = parseJsonMaybe<Record<string, unknown>>(req.body.product, req.body.product || req.body || {});
  res.json(await updateProduct(String(req.params.id), body, req.file || null, req.user || null));
}

export async function deleteProductController(req: Request, res: Response): Promise<void> {
  await deleteProduct(String(req.params.id));
  res.status(204).end();
}

export async function getProductDetailsController(req: Request, res: Response): Promise<void> {
  res.json(await getProductDetails(String(req.params.productId)));
}

export async function createProductDetailsController(req: Request, res: Response): Promise<void> {
  res.status(201).json(await setProductDetails(String(req.params.productId), req.body || {}));
}

export async function deleteProductDetailsController(req: Request, res: Response): Promise<void> {
  await deleteProductDetails(String(req.params.productId));
  res.status(204).end();
}
