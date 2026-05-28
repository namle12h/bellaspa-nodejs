import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { listRoomsController } from '../controllers/room.controller.ts';

export function buildRoomsRouter(): Router {
  const router = Router();
  router.get('/', asyncHandler(listRoomsController));
  return router;
}
