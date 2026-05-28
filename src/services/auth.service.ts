import crypto from 'node:crypto';
import { AppError } from '../lib/http.ts';
import { signAccessToken, verifyToken } from '../lib/jwt.ts';
import { createDoc, findOne, updateDoc, removeDoc } from '../repositories/firestore.repository.ts';
import type { AuthenticatedRequestUser, RefreshTokenDoc, UserDoc } from '../types.ts';
import { createUser, getUserByEmail, getUserByUsername, updatePassword, updateUser, verifyPassword } from './user.service.ts';
import { now, toPublicUser } from './shared.ts';

export async function login(email: string, password: string): Promise<{ accessToken: string; refreshToken: string; user: UserDoc }> {
  const user = (await getUserByEmail(email)) || (await getUserByUsername(email));
  if (!user) {
    throw new AppError('Email không tồn tại', 400);
  }

  if (!(await verifyPassword(user, password))) {
    throw new AppError('Sai email hoặc mật khẩu', 400);
  }

  const accessToken = signAccessToken(user);
  const refreshToken = await createRefreshToken(user.email || user.username);
  return { accessToken, refreshToken: refreshToken.token, user };
}

export async function registerCustomer(input: Partial<UserDoc> & { password?: string }): Promise<{ accessToken: string; refreshToken: string; user: Record<string, unknown> | null }> {
  const user = await createUser(input, 'CUSTOMER');
  const accessToken = signAccessToken(user);
  const refreshToken = await createRefreshToken(user.email || user.username);
  return {
    accessToken,
    refreshToken: refreshToken.token,
    user: toPublicUser(user),
  };
}

export async function createRefreshToken(email: string): Promise<RefreshTokenDoc> {
  const token = crypto.randomUUID();
  const expiryDate = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  const payload: RefreshTokenDoc = {
    id: email.toLowerCase(),
    email,
    token,
    expiryDate,
    refreshCount: 0,
    createdAt: now(),
  };
  await createDoc<RefreshTokenDoc>('refreshTokens', payload, email.toLowerCase());
  return payload;
}

export async function findRefreshToken(token: string): Promise<RefreshTokenDoc | null> {
  return findOne<RefreshTokenDoc>('refreshTokens', 'token', token);
}

export async function deleteRefreshTokenByEmail(email: string): Promise<void> {
  await removeDoc('refreshTokens', email.toLowerCase());
}

export async function saveRefreshToken(token: RefreshTokenDoc): Promise<RefreshTokenDoc> {
  await updateDoc<RefreshTokenDoc>('refreshTokens', token.email.toLowerCase(), token);
  return token;
}

export async function refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
  const current = await findRefreshToken(refreshToken);
  if (!current) {
    throw new AppError('Refresh token không hợp lệ', 401);
  }

  if (new Date(current.expiryDate).getTime() < Date.now()) {
    await deleteRefreshTokenByEmail(current.email);
    throw new AppError('Refresh token đã hết hạn, vui lòng đăng nhập lại', 401);
  }

  if ((current.refreshCount || 0) >= 5) {
    await deleteRefreshTokenByEmail(current.email);
    throw new AppError('Số lần refresh đã đạt giới hạn, vui lòng đăng nhập lại', 401);
  }

  const user = await getUserByEmail(current.email);
  if (!user) {
    throw new AppError('User không tồn tại', 404);
  }

  const nextToken = crypto.randomUUID();
  const nextExpiry = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  await saveRefreshToken({
    ...current,
    token: nextToken,
    expiryDate: nextExpiry,
    refreshCount: (current.refreshCount || 0) + 1,
  });

  return {
    accessToken: signAccessToken(user),
    refreshToken: nextToken,
  };
}

export async function logout(user: AuthenticatedRequestUser): Promise<void> {
  await deleteRefreshTokenByEmail(String(user.email || user.username));
}

export function authenticatePayload(token: string): AuthenticatedRequestUser {
  const payload = verifyToken(token);
  return {
    id: (payload.userId as string | number) || payload.sub || '',
    username: String(payload.username || payload.sub || ''),
    email: payload.email ? String(payload.email) : undefined,
    role: String(payload.role || 'CUSTOMER') as AuthenticatedRequestUser['role'],
  };
}

export async function getProfile(user: AuthenticatedRequestUser): Promise<Record<string, unknown> | null> {
  const stored = await getUserByUsername(user.username);
  return toPublicUser(stored);
}

export async function updateProfile(user: AuthenticatedRequestUser, input: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  const updated = await updateUser(user.id, input as any);
  return toPublicUser(updated);
}

export async function changePassword(user: AuthenticatedRequestUser, oldPassword: string, newPassword: string, confirmPassword: string): Promise<void> {
  const stored = await getUserByUsername(user.username);
  if (!stored) {
    throw new AppError('User không tồn tại', 404);
  }

  if (!(await verifyPassword(stored, oldPassword))) {
    throw new AppError('Mật khẩu cũ không đúng', 400);
  }

  if (newPassword !== confirmPassword) {
    throw new AppError('Mật khẩu xác nhận không khớp', 400);
  }

  await updatePassword(stored.id, newPassword);
}
