import { priceLines, sumLines } from './lines.js';
import type { BasketRequest, NewOrder } from './types.js';

/**
 * One-page checkout (BETA, behind BETA_CHECKOUT).
 *
 * Work in progress for the spring relaunch, not ready for customers:
 * - TODO(checkout-v2): payment step. Until then orders are saved as drafts,
 *   which the warehouse never picks.
 * - TODO(checkout-v2): delivery charge and gift wrap pricing.
 */
export function betaCheckout(basket: BasketRequest): NewOrder {
  const lines = priceLines(basket.items);
  const subtotalPence = sumLines(lines);
  return {
    checkout: 'beta',
    status: 'draft',
    lines,
    deliveryPostcode: basket.deliveryPostcode,
    subtotalPence,
    deliveryPence: 0,
    giftWrapPence: 0,
    totalPence: subtotalPence,
  };
}
