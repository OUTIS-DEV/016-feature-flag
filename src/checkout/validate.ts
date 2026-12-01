import { findProduct } from '../catalogue/products.js';
import type { BasketRequest } from './types.js';

export type Validation = { ok: true; basket: BasketRequest } | { ok: false; error: string };

const MAX_LINES = 20;
const MAX_QUANTITY = 10;

export function validateBasket(body: unknown): Validation {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'Request body must be a JSON object' };
  }
  const { items, deliveryPostcode, giftWrap } = body as Record<string, unknown>;

  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: 'items must be a non-empty array' };
  }
  if (items.length > MAX_LINES) {
    return { ok: false, error: `A basket can hold at most ${MAX_LINES} lines` };
  }
  const parsed: BasketRequest['items'] = [];
  for (const [index, item] of items.entries()) {
    const { sku, quantity } = (item ?? {}) as Record<string, unknown>;
    if (typeof sku !== 'string' || !findProduct(sku)) {
      return { ok: false, error: `items[${index}].sku is not a product we sell` };
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return { ok: false, error: `items[${index}].quantity must be a whole number from 1 to ${MAX_QUANTITY}` };
    }
    parsed.push({ sku, quantity });
  }

  if (typeof deliveryPostcode !== 'string' || deliveryPostcode.trim() === '' || deliveryPostcode.length > 10) {
    return { ok: false, error: 'deliveryPostcode is required' };
  }
  if (giftWrap !== undefined && typeof giftWrap !== 'boolean') {
    return { ok: false, error: 'giftWrap must be true or false' };
  }

  return { ok: true, basket: { items: parsed, deliveryPostcode: deliveryPostcode.trim().toUpperCase(), giftWrap: giftWrap ?? false } };
}
