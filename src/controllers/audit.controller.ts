import type { Request, Response } from 'express';
import { getAuditStats, listAuditLogs } from '../services/audit.service.ts';

export async function listAuditLogsController(req: Request, res: Response): Promise<void> {
  res.json(await listAuditLogs());
}

export async function auditStatsController(req: Request, res: Response): Promise<void> {
  res.json(await getAuditStats());
}
