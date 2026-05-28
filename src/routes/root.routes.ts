import { Router } from 'express';
import { healthController, homeController } from '../controllers/home.controller.ts';

export function buildRootRouter(): Router {
  const router = Router();
  router.get('/', homeController);
  router.get('/home', homeController);
  router.get('/health', healthController);
  return router;
}
