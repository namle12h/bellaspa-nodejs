import crypto from 'node:crypto';
import { AppError } from '../lib/http.ts';
import { uploadBuffer } from '../lib/uploads.ts';
import { createDoc, getDoc, listDocs, removeDoc, updateDoc } from '../repositories/firestore.repository.ts';
import type { Express } from 'express';
import type { ServiceDoc } from '../types.ts';
import { ensureArray, now } from './shared.ts';

export async function listServices(): Promise<ServiceDoc[]> {
  return listDocs<ServiceDoc>('services', { orderBy: 'createdAt' });
}

export async function getService(id: string | number): Promise<ServiceDoc | null> {
  return getDoc<ServiceDoc>('services', id);
}

export async function createService(input: Partial<ServiceDoc>): Promise<ServiceDoc> {
  return createDoc<ServiceDoc>('services', {
    id: 0,
    name: String(input.name || ''),
    price: Number(input.price || 0),
    durationMin: Number(input.durationMin || 0),
    active: input.active !== undefined ? Boolean(input.active) : true,
    description: String(input.description || ''),
    imageUrl: String(input.imageUrl || ''),
    sections: ensureArray(input.sections),
    productUsages: ensureArray(input.productUsages),
    createdAt: now(),
    updatedAt: null,
  });
}

export async function updateService(id: string | number, input: Partial<ServiceDoc>): Promise<ServiceDoc> {
  const updated = await updateDoc<ServiceDoc>('services', id, { ...input, updatedAt: now() });
  if (!updated) {
    throw new AppError('Service not found', 404);
  }
  return updated;
}

export async function deleteService(id: string | number): Promise<void> {
  await removeDoc('services', id);
}

export async function uploadServiceImage(file?: Express.Multer.File | null): Promise<string | undefined> {
  if (!file) {
    return undefined;
  }
  const result = await uploadBuffer(file.buffer, {
    folder: 'springweb',
    resource_type: 'image',
    public_id: `${Date.now()}-${file.originalname}`.replace(/[^a-zA-Z0-9._-]/g, '_'),
  });
  return result.secure_url;
}

export async function addSectionItem(
  serviceId: string | number,
  type: string,
  input: Record<string, unknown>,
  files: Record<string, Express.Multer.File[]>
): Promise<Record<string, unknown>> {
  const service = await getService(serviceId);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const sections = ensureArray(service.sections);
  let section = sections.find((item: any) => String(item.type).toLowerCase() === String(type).toLowerCase()) as any;
  if (!section) {
    section = { type, items: [] };
    sections.push(section);
  }

  const uploaded: string[] = [];
  for (const file of Object.values(files || {}).flat()) {
    const url = await uploadServiceImage(file);
    if (url) {
      uploaded.push(url);
    }
  }

  const item = {
    id: input.id || crypto.randomUUID(),
    title: String(input.title || ''),
    description: String(input.description || ''),
    imageUrl: uploaded[0] || String(input.imageUrl || ''),
    beforeImageUrl: uploaded[1] || String(input.beforeImageUrl || ''),
    afterImageUrl: uploaded[2] || String(input.afterImageUrl || ''),
    createdAt: now(),
  };
  section.items = ensureArray(section.items);
  section.items.push(item);
  await updateDoc<ServiceDoc>('services', serviceId, { sections } as any);
  return item;
}

export async function listServiceProducts(serviceId: string | number): Promise<Record<string, unknown>[]> {
  const service = await getService(serviceId);
  return ensureArray(service?.productUsages);
}

export async function addServiceProductUsage(serviceId: string | number, input: Record<string, unknown>): Promise<Record<string, unknown>> {
  const service = await getService(serviceId);
  if (!service) {
    throw new AppError('Service not found', 404);
  }
  const productUsages = ensureArray(service.productUsages);
  const item = {
    id: input.id || crypto.randomUUID(),
    productId: input.productId || null,
    name: String(input.name || ''),
    quantity: Number(input.quantity || 1),
    notes: String(input.notes || ''),
    createdAt: now(),
  };
  productUsages.push(item);
  await updateDoc<ServiceDoc>('services', serviceId, { productUsages } as any);
  return item;
}

export async function deleteServiceProductUsage(serviceId: string | number, usageId: string | number): Promise<void> {
  const service = await getService(serviceId);
  if (!service) {
    throw new AppError('Service not found', 404);
  }
  const productUsages = ensureArray(service.productUsages).filter((item: any) => String(item.id) !== String(usageId));
  await updateDoc<ServiceDoc>('services', serviceId, { productUsages } as any);
}

export function getServiceSection(service: ServiceDoc | null | undefined, type: string): Record<string, unknown> {
  const sections = ensureArray(service?.sections);
  return (
    sections.find((item: any) => String(item.type).toLowerCase() === String(type).toLowerCase()) || {
      type,
      items: [],
    }
  ) as Record<string, unknown>;
}
