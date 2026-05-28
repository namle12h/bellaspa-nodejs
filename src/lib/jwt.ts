import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';
import type { AuthenticatedRequestUser } from '../types.ts';

export function signAccessToken(user: AuthenticatedRequestUser): string {
  const options: jwt.SignOptions = {
    subject: user.username,
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  };

  return jwt.sign(
    {
      role: user.role,
      userId: user.id,
      email: user.email,
      username: user.username,
    },
    env.jwtSecret,
    options
  );
}

export function verifyToken(token: string): jwt.JwtPayload {
  return jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
}
