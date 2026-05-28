import { createDoc, listDocs, removeDoc, updateDoc } from '../repositories/firestore.repository.ts';
import type { Express } from 'express';
import type { AuthenticatedRequestUser, ReviewDoc } from '../types.ts';
import { now } from './shared.ts';
import { uploadServiceImage } from './service.service.ts';

export async function listReviews(): Promise<ReviewDoc[]> {
  return listDocs<ReviewDoc>('reviews', { orderBy: 'createdAt' });
}

export async function createReview(input: Partial<ReviewDoc>, file: Express.Multer.File | null | undefined, currentUser?: AuthenticatedRequestUser | null): Promise<ReviewDoc> {
  const imageUrl = file ? await uploadServiceImage(file) : String(input.imageUrl || '');
  return createDoc<ReviewDoc>('reviews', {
    id: 0,
    customerId: input.customerId || currentUser?.id || null,
    serviceId: input.serviceId || null,
    rating: Number(input.rating || 0),
    comment: String(input.comment || ''),
    status: String(input.status || 'PENDING'),
    imageUrl: imageUrl || undefined,
    createdAt: now(),
    updatedAt: null,
  });
}

export async function updateReview(id: string | number, input: Partial<ReviewDoc>): Promise<ReviewDoc | null> {
  return updateDoc<ReviewDoc>('reviews', id, { ...input, updatedAt: now() } as any);
}

export async function approveReview(id: string | number): Promise<ReviewDoc | null> {
  return updateDoc<ReviewDoc>('reviews', id, { status: 'APPROVED', updatedAt: now() } as any);
}

export async function deleteReview(id: string | number): Promise<void> {
  await removeDoc('reviews', id);
}
