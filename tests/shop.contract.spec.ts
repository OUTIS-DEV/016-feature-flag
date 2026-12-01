// The shop's API contract. These pass on the starter: with no flags set,
// the app runs the classic checkout correctly.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getJson, postJson, SMALL_BASKET, startApi, type RunningApi } from './helpers.js';

let api: RunningApi;

beforeAll(async () => {
  api = await startApi({ GIFT_WRAP: 'true' });
});

afterAll(async () => {
  await api?.close();
});

describe('catalogue', () => {
  it('reports healthy', async () => {
    expect(await getJson(`${api.baseUrl}/health`)).toEqual({ status: 200, body: { status: 'ok' } });
  });

  it('lists the eight seeded products with two-decimal prices', async () => {
    const { status, body } = await getJson(`${api.baseUrl}/products`);
    expect(status).toBe(200);
    expect(body).toHaveLength(8);
    expect(body[0]).toEqual({ sku: 'LL-1001', name: 'Stoneware mixing bowl, 24 cm', price: '18.50' });
    for (const product of body) expect(product.price).toMatch(/^\d+\.\d{2}$/);
  });

  it('answers unknown routes with a JSON 404', async () => {
    expect(await getJson(`${api.baseUrl}/nope`)).toEqual({ status: 404, body: { error: 'Not found' } });
  });
});

describe('classic checkout', () => {
  it('confirms an order and charges £3.95 delivery under £40', async () => {
    const { status, body } = await postJson(`${api.baseUrl}/checkout`, SMALL_BASKET);
    expect(status).toBe(201);
    expect(body).toMatchObject({
      checkout: 'classic',
      status: 'confirmed',
      deliveryPostcode: 'YO1 7HH',
      subtotal: '28.50',
      delivery: '3.95',
      giftWrap: '0.00',
      total: '32.45',
    });
    expect(body.id).toMatch(/^LL-\d{5}$/);
    expect(body.lines).toHaveLength(3);
  });

  it('delivers free from £40 and adds £2.50 gift wrap when asked', async () => {
    const { status, body } = await postJson(`${api.baseUrl}/checkout`, {
      items: [{ sku: 'LL-1005', quantity: 1 }],
      deliveryPostcode: 'ls6 2aa',
      giftWrap: true,
    });
    expect(status).toBe(201);
    expect(body).toMatchObject({ deliveryPostcode: 'LS6 2AA', subtotal: '64.00', delivery: '0.00', giftWrap: '2.50', total: '66.50' });
  });

  it('can be fetched again and appears on the warehouse pick list', async () => {
    const { body: order } = await postJson(`${api.baseUrl}/checkout`, SMALL_BASKET);
    expect(await getJson(`${api.baseUrl}/orders/${order.id}`)).toEqual({ status: 200, body: order });
    const { body: picklist } = await getJson(`${api.baseUrl}/warehouse/picklist`);
    expect(picklist.map((entry: { id: string }) => entry.id)).toContain(order.id);
  });

  it('answers a missing order with 404', async () => {
    expect(await getJson(`${api.baseUrl}/orders/LL-99999`)).toEqual({ status: 404, body: { error: 'Order not found' } });
  });
});

describe('basket validation', () => {
  it.each([
    [{ deliveryPostcode: 'YO1 7HH' }, 'items must be a non-empty array'],
    [{ items: [{ sku: 'LL-0000', quantity: 1 }], deliveryPostcode: 'YO1 7HH' }, 'items[0].sku is not a product we sell'],
    [{ items: [{ sku: 'LL-1001', quantity: 0 }], deliveryPostcode: 'YO1 7HH' }, 'items[0].quantity must be a whole number from 1 to 10'],
    [{ items: [{ sku: 'LL-1001', quantity: 1.5 }], deliveryPostcode: 'YO1 7HH' }, 'items[0].quantity must be a whole number from 1 to 10'],
    [{ items: [{ sku: 'LL-1001', quantity: 1 }] }, 'deliveryPostcode is required'],
    [{ ...SMALL_BASKET, giftWrap: 'yes' }, 'giftWrap must be true or false'],
  ])('rejects %j', async (payload, error) => {
    expect(await postJson(`${api.baseUrl}/checkout`, payload)).toEqual({ status: 400, body: { error } });
  });

  it('rejects malformed JSON', async () => {
    const response = await fetch(`${api.baseUrl}/checkout`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'Request body is not valid JSON' });
  });
});

describe('features endpoint', () => {
  it('reports the flags the app is running with', async () => {
    expect(await getJson(`${api.baseUrl}/features`)).toEqual({ status: 200, body: { betaCheckout: false, giftWrap: true } });
  });

  it('refuses gift wrap when the flag is off', async () => {
    const plain = await startApi({});
    try {
      expect(await postJson(`${plain.baseUrl}/checkout`, { ...SMALL_BASKET, giftWrap: true })).toEqual({
        status: 400,
        body: { error: 'Gift wrap is not available at the moment' },
      });
    } finally {
      await plain.close();
    }
  });
});
