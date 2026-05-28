import { AppError } from '../lib/http.ts';
import { comparePassword, hashPassword } from '../lib/password.ts';
import { createDoc, findMany, findOne, getDoc, listDocs, removeDoc, updateDoc } from '../repositories/firestore.repository.ts';
import type { Role, UserDoc } from '../types.ts';
import { normalizeRole, now } from './shared.ts';

export async function listUsersByRole(role: Role): Promise<UserDoc[]> {
  return listDocs<UserDoc>('users', { field: 'role', value: role });
}

export async function getUserById(id: string | number): Promise<UserDoc | null> {
  return getDoc<UserDoc>('users', id);
}

export async function getUserByUsername(username: string): Promise<UserDoc | null> {
  return findOne<UserDoc>('users', 'username', username);
}

export async function getUserByEmail(email: string): Promise<UserDoc | null> {
  return findOne<UserDoc>('users', 'email', email);
}

export async function createUser(input: Partial<UserDoc> & { password?: string }, role: Role): Promise<UserDoc> {
  const username = String(input.username || '').trim();
  if (!username) {
    throw new AppError('Username is required', 400);
  }

  if (await getUserByUsername(username)) {
    throw new AppError('Username đã tồn tại', 400);
  }

  if (input.email && (await getUserByEmail(String(input.email)))) {
    throw new AppError('Email đã tồn tại', 400);
  }

  const passwordHash = await hashPassword(String(input.password || input.passwordHash || '123456'));
  const payload: UserDoc = {
    id: 0,
    username,
    passwordHash,
    name: input.name || '',
    email: input.email || username,
    phone: input.phone || '',
    gender: input.gender || '',
    status: input.status || 'ACTIVE',
    createdAt: input.createdAt || now(),
    address: input.address || '',
    role: normalizeRole(role),
    dob: input.dob || null,
    totalSpent: input.totalSpent ?? 0,
    rankLevel: input.rankLevel || 'NEWBIE',
    loyaltyPoints: input.loyaltyPoints ?? 0,
    notes: input.notes || '',
    hireDate: input.hireDate || null,
    baseSalary: input.baseSalary ?? 0,
    bonus: input.bonus ?? 0,
    commissionRate: input.commissionRate ?? 0,
    staffRank: input.staffRank || 'BRONZE',
    totalRevenue: input.totalRevenue ?? 0,
  };

  const created = await createDoc<UserDoc>('users', payload);
  return created;
}

export async function updateUser(id: string | number, input: Partial<UserDoc> & { password?: string }): Promise<UserDoc> {
  const patch: Record<string, unknown> = { ...input };
  delete patch.id;

  if (patch.password || patch.newPassword) {
    patch.passwordHash = await hashPassword(String(patch.password || patch.newPassword));
    delete patch.password;
    delete patch.newPassword;
  }

  const updated = await updateDoc<UserDoc>('users', id, patch as Partial<UserDoc>);
  if (!updated) {
    throw new AppError('User không tồn tại', 404);
  }
  return updated;
}

export async function deleteUser(id: string | number): Promise<void> {
  await removeDoc('users', id);
}

export async function verifyPassword(user: UserDoc, password: string): Promise<boolean> {
  return comparePassword(password, user.passwordHash);
}

export async function updatePassword(userId: string | number, newPassword: string): Promise<UserDoc> {
  const updated = await updateDoc<UserDoc>('users', userId, { passwordHash: await hashPassword(newPassword) });
  if (!updated) {
    throw new AppError('User không tồn tại', 404);
  }
  return updated;
}
