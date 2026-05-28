import type { Request, Response } from 'express';
import { getAppointmentStats, getCategorySummary, getCustomerStats, getOverview, getPerformanceStats, getRevenueAnalysis, getRevenueTrend, getServiceBreakdown } from '../services/stats.service.ts';

export async function revenueTrendController(req: Request, res: Response): Promise<void> {
  res.json(await getRevenueTrend());
}

export async function serviceBreakdownController(req: Request, res: Response): Promise<void> {
  res.json(await getServiceBreakdown());
}

export async function appointmentStatsController(req: Request, res: Response): Promise<void> {
  res.json(await getAppointmentStats());
}

export async function overviewController(req: Request, res: Response): Promise<void> {
  res.json(await getOverview());
}

export async function customersStatsController(req: Request, res: Response): Promise<void> {
  res.json(await getCustomerStats());
}

export async function performanceStatsController(req: Request, res: Response): Promise<void> {
  res.json(await getPerformanceStats());
}

export async function revenueAnalysisController(req: Request, res: Response): Promise<void> {
  res.json(await getRevenueAnalysis());
}

export async function categorySummaryController(req: Request, res: Response): Promise<void> {
  res.json(await getCategorySummary());
}
