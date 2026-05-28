import { listDocs } from '../repositories/firestore.repository.ts';
import type { InvoiceDoc, ProductDoc, ServiceDoc, UserDoc } from '../types.ts';
import { listUsersByRole } from './user.service.ts';

export async function getOverview(): Promise<Record<string, number>> {
  const [users, appointments, invoices, products, services] = await Promise.all([
    listDocs<UserDoc>('users'),
    listDocs<Record<string, unknown>>('appointments'),
    listDocs<InvoiceDoc>('invoices'),
    listDocs<ProductDoc>('products'),
    listDocs<ServiceDoc>('services'),
  ]);

  return {
    totalCustomers: users.filter((user) => user.role === 'CUSTOMER').length,
    totalStaff: users.filter((user) => user.role === 'STAFF').length,
    totalAppointments: appointments.length,
    totalInvoices: invoices.length,
    totalRevenue: invoices.reduce((sum, invoice) => sum + Number(invoice.total || 0), 0),
    totalProducts: products.length,
    totalServices: services.length,
  };
}

export async function getRevenueTrend(): Promise<Array<{ date: string; value: number }>> {
  const invoices = await listDocs<InvoiceDoc>('invoices', { orderBy: 'createdAt' });
  const map = new Map<string, number>();
  for (const invoice of invoices) {
    const date = String(invoice.createdAt || '').slice(0, 10);
    map.set(date, (map.get(date) || 0) + Number(invoice.total || 0));
  }
  return [...map.entries()].map(([date, value]) => ({ date, value }));
}

export async function getServiceBreakdown(): Promise<Array<{ serviceId: string | number; name: string; value: number }>> {
  const services = await listDocs<ServiceDoc>('services', { orderBy: 'createdAt' });
  return services.map((service) => ({
    serviceId: service.id,
    name: service.name,
    value: Array.isArray(service.productUsages) ? service.productUsages.reduce((sum, item: any) => sum + Number(item.quantity || 0), 0) : 0,
  }));
}

export async function getAppointmentStats(): Promise<Record<string, number>> {
  const appointments = await listDocs<Record<string, unknown>>('appointments', { orderBy: 'createdAt' });
  const counts: Record<string, number> = {};
  for (const item of appointments) {
    const key = String(item.status || 'UNKNOWN');
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

export async function getCustomerStats(): Promise<Array<Record<string, unknown>>> {
  const customers = await listUsersByRole('CUSTOMER');
  return customers.map((customer) => ({
    id: customer.id,
    name: customer.name,
    totalSpent: Number(customer.totalSpent || 0),
    loyaltyPoints: Number(customer.loyaltyPoints || 0),
  }));
}

export async function getPerformanceStats(): Promise<Array<Record<string, unknown>>> {
  const staff = await listUsersByRole('STAFF');
  return staff.map((member) => ({
    id: member.id,
    name: member.name,
    totalRevenue: Number(member.totalRevenue || 0),
    bonus: Number(member.bonus || 0),
  }));
}

export async function getRevenueAnalysis(): Promise<Array<Record<string, unknown>>> {
  const invoices = await listDocs<InvoiceDoc>('invoices', { orderBy: 'createdAt' });
  return invoices.map((invoice) => ({
    txnRef: invoice.txnRef,
    total: Number(invoice.total || 0),
    status: invoice.status,
    createdAt: invoice.createdAt,
  }));
}

export async function getCategorySummary(): Promise<Array<Record<string, unknown>>> {
  const products = await listDocs<ProductDoc>('products', { orderBy: 'createdAt' });
  const counts = new Map<string, number>();
  for (const product of products) {
    const key = product.category || 'Uncategorized';
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()].map(([category, count]) => ({ category, count }));
}
