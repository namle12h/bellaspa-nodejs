import type { Request, Response } from 'express';
import { AppError } from '../lib/http.ts';
import { createInvoice, getInvoiceById, getInvoiceByTxnRef, listInvoices, listInvoicesByCustomer, listInvoicesByStaff } from '../services/invoice.service.ts';

export async function createInvoiceController(req: Request, res: Response): Promise<void> {
  res.status(201).json(await createInvoice(req.body || {}));
}

export async function listInvoicesController(req: Request, res: Response): Promise<void> {
  res.json(await listInvoices());
}

export async function listInvoicesByCustomerController(req: Request, res: Response): Promise<void> {
  res.json(await listInvoicesByCustomer(String(req.params.customerId)));
}

export async function listInvoicesByStaffController(req: Request, res: Response): Promise<void> {
  res.json(await listInvoicesByStaff(String(req.params.staffId)));
}

export async function getInvoiceByTxnRefController(req: Request, res: Response): Promise<void> {
  const invoice = await getInvoiceByTxnRef(String(req.params.txnRef));
  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }
  res.json(invoice);
}
