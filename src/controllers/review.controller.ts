import type { Request, Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.ts';
import { parseJsonMaybe } from '../services/shared.ts';
import { createReview, approveReview, deleteReview, listReviews, updateReview } from '../services/review.service.ts';

export async function listReviewsController(req: Request, res: Response): Promise<void> {
  res.json(await listReviews());
}

export async function updateReviewController(req: Request, res: Response): Promise<void> {
  res.json(await updateReview(String(req.params.id), req.body || {}));
}

export async function approveReviewController(req: Request, res: Response): Promise<void> {
  res.json(await approveReview(String(req.params.id)));
}

export async function deleteReviewController(req: Request, res: Response): Promise<void> {
  await deleteReview(String(req.params.id));
  res.status(204).end();
}

export async function createReviewController(req: AuthRequest, res: Response): Promise<void> {
  const body = parseJsonMaybe<Record<string, unknown>>(req.body?.review, req.body?.review || req.body || {});
  res.status(201).json(await createReview(body, req.file || null, req.user || null));
}
