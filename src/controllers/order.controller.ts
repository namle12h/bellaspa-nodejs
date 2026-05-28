import type { Request, Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.ts';
import { AppError } from '../lib/http.ts';
import { buildPaymentUrlForOrder, createOrder, getOrderByTxnRef, listAllOrders, listOrdersForCustomer } from '../services/order.service.ts';

export async function createOrderController(req: AuthRequest, res: Response): Promise<void> {
  const order = await createOrder(req.body || {}, req.user!.id);
  const response: Record<string, unknown> = {
    message: 'Order placed successfully',
    order,
  };

  const paymentMethod = String((order as any).paymentMethod || '').toLowerCase();
  if (paymentMethod.includes('cod') || paymentMethod.includes('receive')) {
    res.json(response);
    return;
  }

  if (String((order as any).status || '').toUpperCase() === 'PENDING') {
    response.paymentUrl = await buildPaymentUrlForOrder(String((order as any).txnRef || ''), req.ip || '127.0.0.1');
  }

  res.json(response);
}

export async function listCustomerOrdersController(req: AuthRequest, res: Response): Promise<void> {
  res.json(await listOrdersForCustomer(req.user!.id));
}

export async function listAllOrdersController(req: Request, res: Response): Promise<void> {
  res.json(await listAllOrders());
}

export async function getOrderByTxnRefController(req: AuthRequest, res: Response): Promise<void> {
  const order = await getOrderByTxnRef(String(req.params.txnRef));
  if (!order) {
    throw new AppError('Order not found', 404);
  }
  if (Number((order as any).customerId) !== Number(req.user!.id) && req.user!.role !== 'ADMIN' && req.user!.role !== 'STAFF') {
    throw new AppError('Không có quyền xem đơn hàng này', 403);
  }
  res.json(order);
}
