import type { AuthenticatedRequestUser, InvoiceDoc, OrderDoc } from '../types.ts';
import { createInvoice, getInvoiceByTxnRef, listInvoices, listInvoicesByCustomer } from './invoice.service.ts';
import { makeTxnRef, now } from './shared.ts';
import { createDoc, getDoc, listDocs } from '../repositories/firestore.repository.ts';
import { AppError } from '../lib/http.ts';
import { createPaymentUrl } from '../lib/vnpay.ts';

export async function createOrder(input: Record<string, unknown>, customerId: string | number): Promise<OrderDoc> {
  const txnRef = String(input.txnRef || makeTxnRef('ORD'));
  const invoice = await createInvoice({
    total: Number(input.total || 0),
    status: String(input.status || 'PENDING'),
    createdAt: now(),
    appointmentId: input.appointmentId as string | number | null | undefined,
    customerId,
    items: Array.isArray(input.items) ? input.items : [],
    subTotal: input.subTotal as number | null | undefined,
    vat: input.vat as number | null | undefined,
    discountAmount: input.discountAmount as number | null | undefined,
    paymentMethod: String(input.paymentMethod || 'COD'),
    amountPaid: input.amountPaid as number | null | undefined,
    changeAmount: input.changeAmount as number | null | undefined,
    notes: String(input.notes || ''),
    transactionId: String(input.transactionId || ''),
    txnRef,
    expiredAt: input.expiredAt as string | null | undefined,
    receiverName: String(input.receiverName || ''),
    receiverPhone: String(input.receiverPhone || ''),
    addressDetail: String(input.addressDetail || ''),
    cityName: String(input.cityName || ''),
    districtName: String(input.districtName || ''),
    communeName: String(input.communeName || ''),
  });

  return createDoc<OrderDoc>('orders', {
    ...(invoice as InvoiceDoc),
    type: 'ORDER',
  });
}

export async function listOrdersForCustomer(customerId: string | number): Promise<OrderDoc[]> {
  return listDocs<OrderDoc>('orders', { field: 'customerId', value: Number(customerId) });
}

export async function listAllOrders(): Promise<OrderDoc[]> {
  return listDocs<OrderDoc>('orders', { orderBy: 'createdAt' });
}

export async function getOrderByTxnRef(txnRef: string): Promise<OrderDoc | null> {
  const orders = await listDocs<OrderDoc>('orders', { field: 'txnRef', value: txnRef });
  return orders[0] || null;
}

export async function buildPaymentUrlForOrder(txnRef: string, ipAddress: string): Promise<string> {
  const invoice = await getInvoiceByTxnRef(txnRef);
  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }
  return createPaymentUrl(invoice, ipAddress);
}
