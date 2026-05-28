import type { Request, Response } from 'express';
import { listRooms } from '../services/room.service.ts';

export async function listRoomsController(req: Request, res: Response): Promise<void> {
  res.json(await listRooms());
}
