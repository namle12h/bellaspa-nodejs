import { createDoc, listDocs, removeDoc, updateDoc } from '../repositories/firestore.repository.ts';
import type { NotificationDoc } from '../types.ts';
import { now } from './shared.ts';

export async function createNotification(input: Partial<NotificationDoc>): Promise<NotificationDoc> {
  return createDoc<NotificationDoc>('notifications', {
    id: 0,
    title: String(input.title || ''),
    message: String(input.message || ''),
    type: String(input.type || 'SYSTEM'),
    targetId: input.targetId || null,
    entityType: String(input.entityType || ''),
    entityId: input.entityId || null,
    isRead: Boolean(input.isRead || false),
    isDeleted: Boolean(input.isDeleted || false),
    createdAt: String(input.createdAt || now()),
    updatedAt: now(),
  });
}

export async function listNotificationsByUser(userId: string | number): Promise<NotificationDoc[]> {
  return listDocs<NotificationDoc>('notifications', { field: 'targetId', value: Number(userId) });
}

export async function markNotificationRead(id: string | number): Promise<NotificationDoc | null> {
  return updateDoc<NotificationDoc>('notifications', id, { isRead: true, updatedAt: now() } as any);
}

export async function markAllNotificationsRead(userId: string | number): Promise<number> {
  const notifications = await listNotificationsByUser(userId);
  for (const notification of notifications) {
    await updateDoc<NotificationDoc>('notifications', notification.id, { isRead: true, updatedAt: now() } as any);
  }
  return notifications.length;
}

export async function deleteNotificationsByUser(userId: string | number): Promise<number> {
  const notifications = await listNotificationsByUser(userId);
  for (const notification of notifications) {
    await removeDoc('notifications', notification.id);
  }
  return notifications.length;
}
