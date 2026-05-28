import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { requireRole } from '../middlewares/auth.middleware.ts';
import {
  appointmentStatsController,
  categorySummaryController,
  customersStatsController,
  overviewController,
  performanceStatsController,
  revenueAnalysisController,
  revenueTrendController,
  serviceBreakdownController,
} from '../controllers/stats.controller.ts';

export function buildStatsRouter(): Router {
  const router = Router();
  router.get('/revenue-trend', requireRole('ADMIN', 'STAFF'), asyncHandler(revenueTrendController));
  router.get('/service-breakdown', requireRole('ADMIN', 'STAFF'), asyncHandler(serviceBreakdownController));
  router.get('/appointment-stats', requireRole('ADMIN', 'STAFF'), asyncHandler(appointmentStatsController));
  router.get('/overview', requireRole('ADMIN', 'STAFF'), asyncHandler(overviewController));
  router.get('/customers', requireRole('ADMIN', 'STAFF'), asyncHandler(customersStatsController));
  router.get('/performance', requireRole('ADMIN', 'STAFF'), asyncHandler(performanceStatsController));
  router.get('/revenue-analysis', requireRole('ADMIN', 'STAFF'), asyncHandler(revenueAnalysisController));
  router.get('/category-summary', requireRole('ADMIN', 'STAFF'), asyncHandler(categorySummaryController));
  return router;
}
