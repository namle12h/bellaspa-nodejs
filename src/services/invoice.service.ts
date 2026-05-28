import { AppError } from '../lib/http.ts';
import { createDoc, getDoc, listDocs, updateDoc } from '../repositories/firestore.repository.ts';
import type { InvoiceDoc, PaymentDoc } from '../types.ts';
import { makeTxnRef, now } from './shared.ts';

export async function createInvoice(input: Partial<InvoiceDoc>): Promise<InvoiceDoc> {
  const txnRef = input.txnRef || makeTxnRef('INV');
  return createDoc<InvoiceDoc>('invoices', {
    id: 0,
    total: Number(input.total || 0),
    status: String(input.status || 'PENDING'),
    createdAt: String(input.createdAt || now()),
    updatedAt: input.updatedAt || null,
    appointmentId: input.appointmentId || null,
    customerId: input.customerId || null,
    items: input.items || [],
    subTotal: input.subTotal ?? null,
    vat: input.vat ?? null,
    discountAmount: input.discountAmount ?? null,
    paymentMethod: String(input.paymentMethod || ''),
    amountPaid: input.amountPaid ?? null,
    changeAmount: input.changeAmount ?? null,
    notes: String(input.notes || ''),
    transactionId: String(input.transactionId || ''),
    txnRef,
    expiredAt: input.expiredAt || null,
    receiverName: String(input.receiverName || ''),
    receiverPhone: String(input.receiverPhone || ''),
    addressDetail: String(input.addressDetail || ''),
    cityName: String(input.cityName || ''),
    districtName: String(input.districtName || ''),
    communeName: String(input.communeName || ''),
  });
}

export async function listInvoices(): Promise<InvoiceDoc[]> {
  return listDocs<InvoiceDoc>('invoices', { orderBy: 'createdAt' });
}

export async function getInvoiceById(id: string | number): Promise<InvoiceDoc | null> {
  return getDoc<InvoiceDoc>('invoices', id);
}

export async function getInvoiceByTxnRef(txnRef: string): Promise<InvoiceDoc | null> {
  const invoices = await listDocs<InvoiceDoc>('invoices', { field: 'txnRef', value: txnRef });
  return invoices[0] || null;
}

export async function listInvoicesByCustomer(customerId: string | number): Promise<InvoiceDoc[]> {
  return listDocs<InvoiceDoc>('invoices', { field: 'customerId', value: Number(customerId) });
}

export async function listInvoicesByStaff(staffId: string | number): Promise<InvoiceDoc[]> {
  return listDocs<InvoiceDoc>('invoices', { field: 'staffId', value: Number(staffId) });
}

export async function updateInvoiceByTxnRef(txnRef: string, patch: Partial<InvoiceDoc>): Promise<InvoiceDoc> {
  const invoice = await getInvoiceByTxnRef(txnRef);
  if (!invoice) {
    throw new AppError(`Invoice not found for txnRef: ${txnRef}`, 404);
  }
  const updated = await updateDoc<InvoiceDoc>('invoices', invoice.id, patch);
  if (!updated) {
    throw new AppError('Invoice not found', 404);
  }
  return updated;
}

export async function createPayment(input: Partial<PaymentDoc>): Promise<PaymentDoc> {
  return createDoc<PaymentDoc>('payments', {
    id: 0,
    invoiceId: input.invoiceId || null,
    invoiceTxnRef: input.invoiceTxnRef || null,
    method: String(input.method || ''),
    amount: Number(input.amount || 0),
    paidAt: String(input.paidAt || now()),
  });
}

export async function setInvoicePaid(invoice: InvoiceDoc, transactionNo?: string | null): Promise<InvoiceDoc> {
  const updated = await updateDoc<InvoiceDoc>('invoices', invoice.id, {
    status: 'PAID',
    updatedAt: now(),
    transactionId: transactionNo || invoice.transactionId || '',
  } as any);
  if (!updated) {
    throw new AppError('Invoice not found', 404);
  }
  return updated;
}

export async function setInvoiceFailed(invoice: InvoiceDoc): Promise<InvoiceDoc> {
  const updated = await updateDoc<InvoiceDoc>('invoices', invoice.id, { status: 'FAILED', updatedAt: now() } as any);
  if (!updated) {
    throw new AppError('Invoice not found', 404);
  }
  return updated;
}
