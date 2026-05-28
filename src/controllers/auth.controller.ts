import type { Request, Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.ts';
import { AppError } from '../lib/http.ts';
import {
  changePassword,
  deleteRefreshTokenByEmail,
  getProfile,
  login,
  refreshAccessToken,
  registerCustomer,
  updateProfile,
  logout,
} from '../services/auth.service.ts';
import { getAppointmentsByCustomerUsername, cancelAppointment } from '../services/appointment.service.ts';
import { toPublicUser } from '../services/shared.ts';

export async function loginController(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body || {};
  const result = await login(String(email || ''), String(password || ''));
  res.json({ accessToken: result.accessToken, refreshToken: result.refreshToken });
}

export async function registerController(req: Request, res: Response): Promise<void> {
  const result = await registerCustomer(req.body || {});
  res.status(201).json(result);
}

export async function profileController(req: AuthRequest, res: Response): Promise<void> {
  const user = await getProfile(req.user!);
  res.json({ user });
}

export async function updateProfileController(req: AuthRequest, res: Response): Promise<void> {
  const user = await updateProfile(req.user!, req.body || {});
  res.json({ message: 'Cập nhật thông tin thành công', user });
}

export async function changePasswordController(req: AuthRequest, res: Response): Promise<void> {
  const { oldPassword, newPassword, confirmPassword } = req.body || {};
  await changePassword(req.user!, String(oldPassword || ''), String(newPassword || ''), String(confirmPassword || ''));
  res.json({ message: 'Đổi mật khẩu thành công!' });
}

export async function refreshTokenController(req: Request, res: Response): Promise<void> {
  const token = String(req.body?.refreshToken || '');
  if (!token) {
    throw new AppError('Thiếu refresh token', 400);
  }
  const result = await refreshAccessToken(token);
  res.json(result);
}

export async function logoutController(req: AuthRequest, res: Response): Promise<void> {
  await logout(req.user!);
  res.json({ message: 'Đăng xuất thành công!' });
}

export async function myAppointmentsController(req: AuthRequest, res: Response): Promise<void> {
  const appointments = await getAppointmentsByCustomerUsername(req.user!.username);
  res.json(appointments);
}

export async function cancelAppointmentController(req: AuthRequest, res: Response): Promise<void> {
  const appointment = await cancelAppointment(String(req.params.id), req.user!);
  res.json({ message: 'Hủy lịch hẹn thành công!', appointment });
}
