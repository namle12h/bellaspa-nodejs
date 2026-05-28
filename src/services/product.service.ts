import { AppError } from '../lib/http.ts';
import { createDoc, getDoc, listDocs, removeDoc, updateDoc } from '../repositories/firestore.repository.ts';
import type { Express } from 'express';
import type { ProductDoc, AuthenticatedRequestUser } from '../types.ts';
import { now } from './shared.ts';
import { uploadServiceImage } from './service.service.ts';

export async function listProducts(page = 1, limit = 10): Promise<{ content: ProductDoc[]; totalElements: number; totalPages: number; number: number; size: number }> {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.max(1, Number(limit) || 10);
  const all = await listDocs<ProductDoc>('products', { orderBy: 'createdAt' });
  const start = (safePage - 1) * safeLimit;
  return {
    content: all.slice(start, start + safeLimit),
    totalElements: all.length,
    totalPages: Math.ceil(all.length / safeLimit),
    number: safePage - 1,
    size: safeLimit,
  };
}

export async function getProduct(id: string | number): Promise<ProductDoc | null> {
  return getDoc<ProductDoc>('products', id);
}

export async function createProduct(input: Partial<ProductDoc>, file: Express.Multer.File | null | undefined, currentUser?: AuthenticatedRequestUser | null): Promise<ProductDoc> {
  const imageUrl = file ? await uploadServiceImage(file) : String(input.imageUrl || '');
  return createDoc<ProductDoc>('products', {
    id: 0,
    name: String(input.name || ''),
    sku: String(input.sku || ''),
    uom: String(input.uom || ''),
    category: String(input.category || ''),
    brand: String(input.brand || ''),
    description: String(input.description || ''),
    costPrice: Number(input.costPrice || 0),
    salePrice: Number(input.salePrice || 0),
    stockQty: Number(input.stockQty || 0),
    reorderLevel: input.reorderLevel ?? null,
    expDate: input.expDate || null,
    active: input.active !== undefined ? Boolean(input.active) : true,
    imageUrl: imageUrl || undefined,
    createdAt: now(),
    updatedAt: null,
    createdBy: currentUser?.id || input.createdBy || null,
    updatedBy: null,
    details: input.details || null,
    images: input.images || [],
  });
}

export async function updateProduct(id: string | number, input: Partial<ProductDoc>, file: Express.Multer.File | null | undefined, currentUser?: AuthenticatedRequestUser | null): Promise<ProductDoc> {
  const patch: Record<string, unknown> = { ...input, updatedAt: now(), updatedBy: currentUser?.id || input.updatedBy || null };
  if (file) {
    patch.imageUrl = await uploadServiceImage(file);
  }
  const updated = await updateDoc<ProductDoc>('products', id, patch as any);
  if (!updated) {
    throw new AppError('Product not found', 404);
  }
  return updated;
}

export async function deleteProduct(id: string | number): Promise<void> {
  await removeDoc('products', id);
}

export async function getProductDetails(productId: string | number): Promise<Record<string, unknown> | null> {
  const product = await getProduct(productId);
  return product?.details || null;
}

export async function setProductDetails(productId: string | number, details: Record<string, unknown>): Promise<Record<string, unknown>> {
  const product = await getProduct(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  await updateDoc<ProductDoc>('products', productId, { details } as any);
  return details;
}

export async function deleteProductDetails(productId: string | number): Promise<void> {
  await updateDoc<ProductDoc>('products', productId, { details: null } as any);
}
