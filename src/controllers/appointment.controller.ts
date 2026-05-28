import type { Request, Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.ts';
import { AppError } from '../lib/http.ts';
import {
  cancelAppointment as cancelAppointmentService,
  createAppointment,
  deleteAppointment,
  getAppointment,
  listAppointments,
  updateAppointment,
} from '../services/appointment.service.ts';

export async function listAppointmentsController(req: Request, res: Response): Promise<void> {
  res.json(await listAppointments());
}

export async function getAppointmentController(req: Request, res: Response): Promise<void> {
  const appointment = await getAppointment(String(req.params.id));
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }
  res.json(appointment);
}

export async function createPublicAppointmentController(req: Request, res: Response): Promise<void> {
  res.status(201).json(await createAppointment(req.body || {}, null));
}

export async function updateAppointmentController(req: Request, res: Response): Promise<void> {
  res.json(await updateAppointment(String(req.params.id), req.body || {}));
}

export async function deleteAppointmentController(req: Request, res: Response): Promise<void> {
  await deleteAppointment(String(req.params.id));
  res.status(204).end();
}

export async function cancelAppointmentController(req: AuthRequest, res: Response): Promise<void> {
  res.json(await cancelAppointmentService(String(req.params.id), req.user!));
}
