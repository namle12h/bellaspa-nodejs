import type {
  CollectionReference,
  DocumentData,
  DocumentSnapshot,
  Query,
  QueryDocumentSnapshot,
  UpdateData,
} from 'firebase-admin/firestore';
import { db } from '../config/firebase.ts';

export type CollectionName =
  | 'users'
  | 'refreshTokens'
  | 'appointments'
  | 'services'
  | 'products'
  | 'invoices'
  | 'payments'
  | 'orders'
  | 'reviews'
  | 'notifications'
  | 'rooms'
  | 'auditLogs'
  | '_counters';

export function collection(name: CollectionName): CollectionReference<DocumentData> {
  return db.collection(name);
}

export function normalizeDoc<T extends object>(doc: QueryDocumentSnapshot<DocumentData> | DocumentSnapshot<DocumentData>): T | null {
  if (!doc.exists) {
    return null;
  }

  const data = doc.data() as Record<string, unknown>;
  const id = Number.isNaN(Number(doc.id)) ? doc.id : Number(doc.id);
  return {
    id,
    ...data,
  } as T;
}

export async function nextId(collectionName: CollectionName): Promise<number> {
  const ref = collection('_counters').doc(collectionName);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const current = snap.exists ? Number((snap.data()?.value as number | undefined) || 0) : 0;
    const value = current + 1;
    tx.set(ref, { value }, { merge: true });
    return value;
  });
}

export async function createDoc<T extends object>(
  collectionName: CollectionName,
  data: T,
  id: string | number = null as unknown as string | number
): Promise<T> {
  const docId = id ?? (await nextId(collectionName));
  const ref = collection(collectionName).doc(String(docId));
  const payload = { ...data, id: Number.isNaN(Number(docId)) ? docId : Number(docId) } as T;
  await ref.set(payload as DocumentData, { merge: false });
  return payload;
}

export async function upsertDoc<T extends object>(
  collectionName: CollectionName,
  id: string | number,
  data: Partial<T>
): Promise<T> {
  const ref = collection(collectionName).doc(String(id));
  const payload = { ...data, id: Number.isNaN(Number(id)) ? id : Number(id) } as T;
  await ref.set(payload as DocumentData, { merge: true });
  return payload;
}

export async function updateDoc<T extends object>(
  collectionName: CollectionName,
  id: string | number,
  patch: Partial<T>
): Promise<T | null> {
  const ref = collection(collectionName).doc(String(id));
  await ref.update(patch as UpdateData<DocumentData>);
  const snap = await ref.get();
  return normalizeDoc<T>(snap);
}

export async function removeDoc(collectionName: CollectionName, id: string | number): Promise<void> {
  await collection(collectionName).doc(String(id)).delete();
}

export async function getDoc<T extends object>(collectionName: CollectionName, id: string | number): Promise<T | null> {
  const snap = await collection(collectionName).doc(String(id)).get();
  return normalizeDoc<T>(snap);
}

export async function findOne<T extends object>(
  collectionName: CollectionName,
  field: string,
  value: unknown
): Promise<T | null> {
  const snap = await collection(collectionName).where(field, '==', value).limit(1).get();
  return snap.empty ? null : (normalizeDoc<T>(snap.docs[0]) as T);
}

export async function findMany<T extends object>(
  collectionName: CollectionName,
  field?: string,
  value?: unknown
): Promise<T[]> {
  let query: Query<DocumentData> = collection(collectionName);
  if (field !== undefined) {
    query = query.where(field, '==', value);
  }
  const snap = await query.get();
  return snap.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => normalizeDoc<T>(doc) as T);
}

export async function listDocs<T extends object>(
  collectionName: CollectionName,
  options: { field?: string; value?: unknown; orderBy?: string; limit?: number; offset?: number } = {}
): Promise<T[]> {
  let query: Query<DocumentData> = collection(collectionName);
  if (options.field !== undefined) {
    query = query.where(options.field, '==', options.value);
  }
  if (options.orderBy) {
    query = query.orderBy(options.orderBy, 'desc');
  }
  if (options.offset) {
    query = query.offset(options.offset);
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }
  const snap = await query.get();
  return snap.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => normalizeDoc<T>(doc) as T);
}
