import { Router } from 'express';
import { presentOrder } from './present.js';
import type { OrderStore } from './store.js';

export function ordersRouter(orders: OrderStore) {
  const router = Router();

  router.get('/orders/:id', (request, response) => {
    const order = orders.find(request.params.id);
    if (!order) {
      response.status(404).json({ error: 'Order not found' });
      return;
    }
    response.json(presentOrder(order));
  });

  /** What the warehouse packs next: confirmed orders only. */
  router.get('/warehouse/picklist', (_request, response) => {
    response.json(
      orders
        .all()
        .filter((order) => order.status === 'confirmed')
        .map((order) => ({ id: order.id, postcode: order.deliveryPostcode, lines: order.lines.map(({ sku, quantity }) => ({ sku, quantity })) })),
    );
  });

  return router;
}
