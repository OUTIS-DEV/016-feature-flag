import type { Order } from '../checkout/types.js';
import { formatPence } from '../money.js';

/** The JSON shape customers and the warehouse see. Money as "12.34" strings. */
export function presentOrder(order: Order) {
  return {
    id: order.id,
    checkout: order.checkout,
    status: order.status,
    lines: order.lines.map((line) => ({
      sku: line.sku,
      name: line.name,
      quantity: line.quantity,
      unitPrice: formatPence(line.unitPence),
      total: formatPence(line.totalPence),
    })),
    deliveryPostcode: order.deliveryPostcode,
    subtotal: formatPence(order.subtotalPence),
    delivery: formatPence(order.deliveryPence),
    giftWrap: formatPence(order.giftWrapPence),
    total: formatPence(order.totalPence),
  };
}
