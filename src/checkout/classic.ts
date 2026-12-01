import { priceLines, sumLines } from './lines.js';
import type { BasketRequest, NewOrder } from './types.js';

export const FREE_DELIVERY_FROM_PENCE = 4000;
export const DELIVERY_PENCE = 395;
export const GIFT_WRAP_PENCE = 250;

/**
 * The checkout customers have used since 2023: standard delivery is £3.95,
 * free from £40; gift wrap is £2.50 per order. Payment is taken before this
 * runs, so the order is confirmed and goes straight to the warehouse.
 */
export function classicCheckout(basket: BasketRequest): NewOrder {
  const lines = priceLines(basket.items);
  const subtotalPence = sumLines(lines);
  const deliveryPence = subtotalPence >= FREE_DELIVERY_FROM_PENCE ? 0 : DELIVERY_PENCE;
  const giftWrapPence = basket.giftWrap ? GIFT_WRAP_PENCE : 0;
  return {
    checkout: 'classic',
    status: 'confirmed',
    lines,
    deliveryPostcode: basket.deliveryPostcode,
    subtotalPence,
    deliveryPence,
    giftWrapPence,
    totalPence: subtotalPence + deliveryPence + giftWrapPence,
  };
}
