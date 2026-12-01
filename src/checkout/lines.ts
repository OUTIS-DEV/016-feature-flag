import { findProduct } from '../catalogue/products.js';
import type { BasketRequest, OrderLine } from './types.js';

export function priceLines(items: BasketRequest['items']): OrderLine[] {
  return items.map(({ sku, quantity }) => {
    const product = findProduct(sku)!;
    return { sku, name: product.name, quantity, unitPence: product.pricePence, totalPence: product.pricePence * quantity };
  });
}

export function sumLines(lines: OrderLine[]): number {
  return lines.reduce((total, line) => total + line.totalPence, 0);
}
