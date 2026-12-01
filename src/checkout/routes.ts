import { Router } from 'express';
import type { Features } from '../config.js';
import { presentOrder } from '../orders/present.js';
import type { OrderStore } from '../orders/store.js';
import { betaCheckout } from './beta.js';
import { classicCheckout } from './classic.js';
import { validateBasket } from './validate.js';

export function checkoutRouter(features: Features, orders: OrderStore) {
  const router = Router();

  router.post('/checkout', (request, response) => {
    const result = validateBasket(request.body);
    if (!result.ok) {
      response.status(400).json({ error: result.error });
      return;
    }
    if (result.basket.giftWrap && !features.giftWrap) {
      response.status(400).json({ error: 'Gift wrap is not available at the moment' });
      return;
    }
    const checkout = features.betaCheckout ? betaCheckout : classicCheckout;
    const order = orders.add(checkout(result.basket));
    response.status(201).json(presentOrder(order));
  });

  return router;
}
