import express from 'express';
import { notFound, errorHandler } from '../middlewares/error.middleware.ts';
import { buildRootRouter } from './root.routes.ts';
import { buildPaymentRouter } from './payment.routes.ts';
import { buildAuthRouter } from './auth.routes.ts';
import { buildCustomerRouter } from './customer.routes.ts';
import { buildStaffRouter } from './staff.routes.ts';
import { buildServicesRouter } from './services.routes.ts';
import { buildProductsRouter } from './products.routes.ts';
import { buildAppointmentsRouter } from './appointments.routes.ts';
import { buildInvoicesRouter } from './invoices.routes.ts';
import { buildOrdersRouter } from './orders.routes.ts';
import { buildReviewsRouter } from './reviews.routes.ts';
import { buildNotificationsRouter } from './notifications.routes.ts';
import { buildStatsRouter } from './stats.routes.ts';
import { buildAuditRouter } from './audit.routes.ts';
import { buildRoomsRouter } from './rooms.routes.ts';

export function registerRoutes(app: express.Express): void {
  app.use('/', buildRootRouter());
  app.use('/', buildPaymentRouter());

  const api = express.Router();
  api.use('/auth', buildAuthRouter());
  api.use('/customers', buildCustomerRouter());
  api.use('/staff', buildStaffRouter());
  api.use('/services', buildServicesRouter());
  api.use('/products', buildProductsRouter());
  api.use('/appointments', buildAppointmentsRouter());
  api.use('/invoices', buildInvoicesRouter());
  api.use('/orders', buildOrdersRouter());
  api.use('/reviews', buildReviewsRouter());
  api.use('/notifications', buildNotificationsRouter());
  api.use('/stats', buildStatsRouter());
  api.use('/history', buildAuditRouter());
  api.use('/rooms', buildRoomsRouter());

  app.use('/api', api);
  app.use(notFound);
  app.use(errorHandler);
}
