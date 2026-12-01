import express, { type NextFunction, type Request, type Response } from 'express';
import { catalogueRouter } from './catalogue/routes.js';
import { checkoutRouter } from './checkout/routes.js';
import type { AppConfig } from './config.js';
import { logger } from './logger.js';
import { ordersRouter } from './orders/routes.js';
import { createOrderStore } from './orders/store.js';

export function createApp(config: AppConfig) {
  const app = express();
  const orders = createOrderStore();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });
  app.get('/api/features', (_request, response) => {
    response.json(config.features);
  });
  app.use('/api', catalogueRouter);
  app.use('/api', checkoutRouter(config.features, orders));
  app.use('/api', ordersRouter(orders));

  app.use((_request, response) => {
    response.status(404).json({ error: 'Not found' });
  });
  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof SyntaxError) {
      response.status(400).json({ error: 'Request body is not valid JSON' });
      return;
    }
    logger.error('unhandled error', { error: error instanceof Error ? error.message : String(error) });
    response.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
