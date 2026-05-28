import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { requireRole } from '../middlewares/auth.middleware.ts';
import { auditStatsController, listAuditLogsController } from '../controllers/audit.controller.ts';

export function buildAuditRouter(): Router {
  const router = Router();
  router.get('/', requireRole('ADMIN', 'STAFF'), asyncHandler(listAuditLogsController));
  router.get('/stats', requireRole('ADMIN', 'STAFF'), asyncHandler(auditStatsController));
  return router;
}
