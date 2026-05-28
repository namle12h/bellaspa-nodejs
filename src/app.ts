import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { registerRoutes } from './routes/index.ts';

export function createApp(): express.Express {
  const app = express();
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan('dev'));
  registerRoutes(app);
  return app;
}
