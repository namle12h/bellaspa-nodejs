import crypto from 'node:crypto';
import type { AuthenticatedRequestUser, Role, UserDoc } from '../types.ts';

export function now(): string {
  return new Date().toISOString();
}

export function makeTxnRef(prefix = 'TXN'): string {
  return `${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
}

export function parseJsonMaybe<T>(value: unknown, fallback: T): T {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  if (typeof value === 'object') {
    return value as T;
  }
  try {
    return JSON.parse(String(value)) as T;
  } catch {
    return fallback;
  }
}

export function ensureArray<T>(value: T[] | T | null | undefined): T[] {
  return Array.isArray(value) ? value : value === null || value === undefined ? [] : [value];
}

export function toPublicUser(user: UserDoc | AuthenticatedRequestUser | null | undefined): Record<string, unknown> | null {
  if (!user) {
    return null;
  }
  const copy: Record<string, unknown> = { ...user };
  delete copy.passwordHash;
  return copy;
}

export function normalizeRole(role: string): Role {
  if (role === 'ADMIN' || role === 'STAFF' || role === 'CUSTOMER') {
    return role;
  }
  return 'CUSTOMER';
}
