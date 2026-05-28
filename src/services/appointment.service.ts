import { AppError } from '../lib/http.ts';
import { createDoc, getDoc, listDocs, removeDoc, updateDoc } from '../repositories/firestore.repository.ts';
import type { AppointmentDoc, AuthenticatedRequestUser } from '../types.ts';
import { now } from './shared.ts';
import { getUserByUsername } from './user.service.ts';

export async function listAppointments(): Promise<AppointmentDoc[]> {
  return listDocs<AppointmentDoc>('appointments', { orderBy: 'createdAt' });
}

export async function getAppointment(id: string | number): Promise<AppointmentDoc | null> {
  return getDoc<AppointmentDoc>('appointments', id);
}

export async function createAppointment(input: Partial<AppointmentDoc>, currentUser: AuthenticatedRequestUser | null = null): Promise<AppointmentDoc> {
  return createDoc<AppointmentDoc>('appointments', {
    id: 0,
    startAt: String(input.startAt || now()),
    endAt: String(input.endAt || now()),
    createdAt: String(input.createdAt || now()),
    updatedAt: input.updatedAt ?? null,
    customerId: (input.customerId || currentUser?.id || null) as any,
    staffId: input.staffId || null,
    roomId: input.roomId || null,
    serviceId: input.serviceId || null,
    status: String(input.status || 'PENDING'),
    notes: String(input.notes || ''),
    contactName: String(input.contactName || currentUser?.name || ''),
    contactEmail: String(input.contactEmail || currentUser?.email || ''),
    contactPhone: String(input.contactPhone || currentUser?.phone || ''),
    transactionId: String(input.transactionId || ''),
  });
}

export async function updateAppointment(id: string | number, patch: Partial<AppointmentDoc>): Promise<AppointmentDoc> {
  const updated = await updateDoc<AppointmentDoc>('appointments', id, { ...patch, updatedAt: now() });
  if (!updated) {
    throw new AppError('Appointment không tồn tại', 404);
  }
  return updated;
}

export async function deleteAppointment(id: string | number): Promise<void> {
  await removeDoc('appointments', id);
}

export async function getAppointmentsByCustomerUsername(username: string): Promise<AppointmentDoc[]> {
  const user = await getUserByUsername(username);
  if (!user) {
    return [];
  }
  return listDocs<AppointmentDoc>('appointments', { field: 'customerId', value: user.id });
}

export async function cancelAppointment(id: string | number, user: AuthenticatedRequestUser): Promise<AppointmentDoc> {
  const appointment = await getAppointment(id);
  if (!appointment) {
    throw new AppError('Appointment không tồn tại', 404);
  }

  if (user.role !== 'ADMIN' && Number(appointment.customerId) !== Number(user.id)) {
    throw new AppError('Không có quyền hủy lịch hẹn này', 403);
  }

  return updateAppointment(id, { status: 'CANCELED' });
}
