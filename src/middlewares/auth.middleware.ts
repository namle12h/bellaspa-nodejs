import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../lib/http.ts';
import { verifyToken } from '../lib/jwt.ts';
import { getUserByUsername } from '../services/user.service.ts';
import type { AuthenticatedRequestUser, Role } from '../types.ts';

export interface AuthRequest extends Request {
  user?: AuthenticatedRequestUser;
  tokenPayload?: Record<string, unknown>;
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim() || null;
}

export function authenticate(allowedRoles?: Role[]) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const token = getBearerToken(req);
      if (!token) {
        throw new AppError('Thiếu token', 401);
      }

      const payload = verifyToken(token);
      const username = String(payload.username || payload.sub || '');
      const user = await getUserByUsername(username);
      if (!user) {
        throw new AppError('Người dùng không tồn tại', 401);
      }

      if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
        throw new AppError('Không đủ quyền', 403);
      }

      req.user = user;
      req.tokenPayload = payload as Record<string, unknown>;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireRole(...roles: Role[]) {
  return authenticate(roles);
}
