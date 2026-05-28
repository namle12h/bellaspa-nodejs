import { listDocs } from '../repositories/firestore.repository.ts';

export async function listRooms(): Promise<Record<string, unknown>[]> {
  return listDocs<Record<string, unknown>>('rooms', { orderBy: 'createdAt' });
}
