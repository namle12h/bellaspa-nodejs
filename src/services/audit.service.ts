import { createDoc, listDocs } from '../repositories/firestore.repository.ts';
import type { BaseDoc } from '../types.ts';
import { now } from './shared.ts';

export interface AuditLogDoc extends BaseDoc {
  action: string;
  entityType?: string;
  entityId?: string | number | null;
  actorId?: string | number | null;
  actorName?: string;
  detail?: string;
}

export async function createAuditLog(input: Partial<AuditLogDoc>): Promise<AuditLogDoc> {
  return createDoc<AuditLogDoc>('auditLogs', {
    id: 0,
    action: String(input.action || ''),
    entityType: String(input.entityType || ''),
    entityId: input.entityId || null,
    actorId: input.actorId || null,
    actorName: String(input.actorName || ''),
    detail: String(input.detail || ''),
    createdAt: String(input.createdAt || now()),
  });
}

export async function listAuditLogs(): Promise<AuditLogDoc[]> {
  return listDocs<AuditLogDoc>('auditLogs', { orderBy: 'createdAt' });
}

export async function getAuditStats(): Promise<Record<string, number>> {
  const logs = await listAuditLogs();
  const counts: Record<string, number> = {};
  for (const log of logs) {
    counts[log.action] = (counts[log.action] || 0) + 1;
  }
  return counts;
}
