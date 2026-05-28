import type { Request, Response } from 'express';
import { AppError } from '../lib/http.ts';
import { createPaymentUrl } from '../lib/vnpay.ts';
import { createPayment, getInvoiceById, getInvoiceByTxnRef, setInvoiceFailed, setInvoicePaid } from '../services/invoice.service.ts';

export async function createPaymentController(req: Request, res: Response): Promise<void> {
  const invoiceId = req.query.invoiceId as string | string[] | undefined;
  const invoice = await getInvoiceById(String(Array.isArray(invoiceId) ? invoiceId[0] : invoiceId || ''));
  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }
  const paymentUrl = createPaymentUrl(invoice, req.ip || '127.0.0.1');
  res.send(`Redirect to: <a href="${paymentUrl}">${paymentUrl}</a>`);
}

export async function paymentReturnController(req: Request, res: Response): Promise<void> {
  const responseCode = String(req.query.vnp_ResponseCode || '');
  const txnRefValue = req.query.vnp_TxnRef as string | string[] | undefined;
  const txnRef = String(Array.isArray(txnRefValue) ? txnRefValue[0] : txnRefValue || '');
  const amountParam = String(req.query.vnp_Amount || '0');
  const transactionNo = String(req.query.vnp_TransactionNo || '');

  const invoice = await getInvoiceByTxnRef(txnRef);
  if (!invoice) {
    throw new AppError(`Invoice not found for txnRef: ${txnRef}`, 404);
  }

  if (responseCode === '00') {
    await setInvoicePaid(invoice, transactionNo);
    await createPayment({
      invoiceId: invoice.id,
      invoiceTxnRef: txnRef,
      method: 'qr',
      amount: Number(amountParam) / 100,
      paidAt: new Date().toISOString(),
    });
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-return?vnp_ResponseCode=00&vnp_TransactionStatus=00&vnp_TxnRef=${encodeURIComponent(txnRef)}`);
    return;
  }

  await setInvoiceFailed(invoice);
  res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-return?vnp_ResponseCode=${encodeURIComponent(responseCode)}&vnp_TxnRef=${encodeURIComponent(txnRef)}`);
}
