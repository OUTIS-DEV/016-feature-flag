import type { NewOrder, Order } from '../checkout/types.js';

export type OrderStore = {
  add(order: NewOrder): Order;
  find(id: string): Order | undefined;
  all(): Order[];
};

/** In-memory orders for this process. Ids are sequential, so runs are deterministic. */
export function createOrderStore(firstNumber = 10001): OrderStore {
  const orders: Order[] = [];
  let next = firstNumber;
  return {
    add(order) {
      const saved: Order = { id: `LL-${next++}`, ...order };
      orders.push(saved);
      return saved;
    },
    find: (id) => orders.find((order) => order.id === id),
    all: () => [...orders],
  };
}
