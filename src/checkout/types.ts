export type BasketRequest = {
  items: { sku: string; quantity: number }[];
  deliveryPostcode: string;
  giftWrap: boolean;
};

export type OrderLine = { sku: string; name: string; quantity: number; unitPence: number; totalPence: number };

export type Order = {
  id: string;
  /** Which checkout created the order. */
  checkout: 'classic' | 'beta';
  /** Only confirmed orders reach the warehouse pick list. */
  status: 'confirmed' | 'draft';
  lines: OrderLine[];
  deliveryPostcode: string;
  subtotalPence: number;
  deliveryPence: number;
  giftWrapPence: number;
  totalPence: number;
};

export type NewOrder = Omit<Order, 'id'>;
