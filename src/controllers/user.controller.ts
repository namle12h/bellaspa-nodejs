import type { Request, Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.ts';
import { AppError } from '../lib/http.ts';
import { createUser, deleteUser, getUserById, listUsersByRole, updateUser } from '../services/user.service.ts';
import { toPublicUser } from '../services/shared.ts';

export async function createCustomerController(req: Request, res: Response): Promise<void> {
  const customer = await createUser(req.body || {}, 'CUSTOMER');
  res.status(201).json(toPublicUser(customer));
}

export async function updateCustomerController(req: Request, res: Response): Promise<void> {
  const customer = await updateUser(String(req.params.id), req.body || {});
  res.json(toPublicUser(customer));
}

export async function deleteCustomerController(req: Request, res: Response): Promise<void> {
  await deleteUser(String(req.params.id));
  res.status(204).end();
}

export async function getCustomerController(req: Request, res: Response): Promise<void> {
  const customer = await getUserById(String(req.params.id));
  if (!customer) {
    throw new AppError('User không tồn tại', 404);
  }
  res.json(toPublicUser(customer));
}

export async function listCustomersController(req: Request, res: Response): Promise<void> {
  const customers = await listUsersByRole('CUSTOMER');
  res.json(customers.map(toPublicUser));
}

export async function customerProfileController(req: AuthRequest, res: Response): Promise<void> {
  res.json(toPublicUser(req.user!));
}

export async function createStaffController(req: Request, res: Response): Promise<void> {
  const staff = await createUser(req.body || {}, 'STAFF');
  res.status(201).json(toPublicUser(staff));
}

export async function updateStaffController(req: Request, res: Response): Promise<void> {
  const staff = await updateUser(String(req.params.id), req.body || {});
  res.json(toPublicUser(staff));
}

export async function deleteStaffController(req: Request, res: Response): Promise<void> {
  await deleteUser(String(req.params.id));
  res.status(204).end();
}

export async function getStaffController(req: Request, res: Response): Promise<void> {
  const staff = await getUserById(String(req.params.id));
  if (!staff) {
    throw new AppError('User không tồn tại', 404);
  }
  res.json(toPublicUser(staff));
}

export async function listStaffController(req: Request, res: Response): Promise<void> {
  const staff = await listUsersByRole('STAFF');
  res.json(staff.map(toPublicUser));
}

export async function meController(req: AuthRequest, res: Response): Promise<void> {
  res.json(toPublicUser(req.user!));
}
