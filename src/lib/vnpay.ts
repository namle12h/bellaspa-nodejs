import crypto from 'node:crypto';
import { AppError } from './http.ts';
import { env } from '../config/env.ts';
import type { InvoiceDoc } from '../types.ts';

function sortObject(obj: Record<string, string | number>): Record<string, string | number> {
  return Object.keys(obj)
    .sort()
    .reduce((result, key) => {
      result[key] = obj[key];
      return result;
    }, {} as Record<string, string | number>);
}

function hmacSHA512(secret: string, data: string): string {
  return crypto.createHmac('sha512', secret).update(data, 'utf-8').digest('hex');
}

export function createPaymentUrl(invoice: InvoiceDoc, ipAddress: string): string {
  if (!env.vnpayTmnCode || !env.vnpayHashSecret) {
    throw new AppError('VNPay credentials are missing', 500);
  }

  const createDate = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
  const orderId = invoice.txnRef || String(invoice.id);
  const amount = Math.round(Number(invoice.total || 0) * 100);
  const params: Record<string, string | number> = {
    vnp_Amount: amount,
    vnp_Command: 'pay',
    vnp_CreateDate: createDate,
    vnp_CurrCode: 'VND',
    vnp_IpAddr: ipAddress || '127.0.0.1',
    vnp_Locale: 'vn',
    vnp_OrderInfo: `Thanh toan hoa don ${orderId}`,
    vnp_OrderType: 'other',
    vnp_ReturnUrl: env.vnpayReturnUrl,
    vnp_TmnCode: env.vnpayTmnCode,
    vnp_TxnRef: orderId,
    vnp_Version: '2.1.0',
  };

  const sorted = sortObject(params);
  const signData = Object.keys(sorted)
    .map((key) => `${key}=${encodeURIComponent(sorted[key]).replace(/%20/g, '+')}`)
    .join('&');
  const secureHash = hmacSHA512(env.vnpayHashSecret, signData);
  const query = Object.keys(sorted)
    .map((key) => `${key}=${encodeURIComponent(sorted[key]).replace(/%20/g, '+')}`)
    .join('&');

  return `${env.vnpayUrl}?${query}&vnp_SecureHash=${secureHash}`;
}
