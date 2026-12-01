// Starts the real server, as `npm run api` does, with different values for
// the flag variables and checks what customers get. Several of these fail
// on the starter: that is the incident.
import { describe, expect, it } from 'vitest';
import { bootServer, getJson, postJson, SMALL_BASKET, type Boot } from './helpers.js';

type Started = Extract<Boot, { started: true }>;

async function withServer(variables: Record<string, string>, check: (server: Started) => Promise<void>) {
  const boot = await bootServer(variables);
  if (!boot.started) {
    throw new Error(`Expected the server to start, but it exited with code ${boot.exitCode}.\n${boot.stdout}${boot.stderr}`);
  }
  try {
    await check(boot);
  } finally {
    await boot.stop();
  }
}

describe('BETA_CHECKOUT', () => {
  it.each([
    ['true', true],
    ['1', true],
    ['false', false],
    ['0', false],
  ])('BETA_CHECKOUT=%s starts the shop with betaCheckout %s', async (value, expected) => {
    await withServer({ BETA_CHECKOUT: value }, async (server) => {
      expect((await getJson(`${server.baseUrl}/features`)).body.betaCheckout).toBe(expected);
      const { status, body } = await postJson(`${server.baseUrl}/checkout`, SMALL_BASKET);
      expect(status).toBe(201);
      expect(body.checkout).toBe(expected ? 'beta' : 'classic');
    });
  });

  it('keeps customers on the classic checkout when BETA_CHECKOUT is not set', async () => {
    await withServer({}, async (server) => {
      const { body } = await postJson(`${server.baseUrl}/checkout`, SMALL_BASKET);
      expect(body).toMatchObject({ checkout: 'classic', status: 'confirmed', total: '32.45' });
    });
  });

  it('with BETA_CHECKOUT=false, orders reach the warehouse and delivery is charged', async () => {
    await withServer({ NODE_ENV: 'production', BETA_CHECKOUT: 'false', GIFT_WRAP: 'true' }, async (server) => {
      const { body: order } = await postJson(`${server.baseUrl}/checkout`, SMALL_BASKET);
      expect(order).toMatchObject({ status: 'confirmed', delivery: '3.95', total: '32.45' });
      const { body: picklist } = await getJson(`${server.baseUrl}/warehouse/picklist`);
      expect(picklist.map((entry: { id: string }) => entry.id)).toEqual([order.id]);
    });
  });

  it.each(['yes', 'off', 'ture'])('refuses to start with BETA_CHECKOUT=%s and says why', async (value) => {
    const boot = await bootServer({ BETA_CHECKOUT: value });
    if (boot.started) await boot.stop();
    expect(boot.started, `the server started with BETA_CHECKOUT=${value}`).toBe(false);
    if (!boot.started) {
      expect(boot.exitCode).not.toBe(0);
      expect(boot.stderr).toContain('BETA_CHECKOUT');
      expect(boot.stderr).toContain(value);
    }
  });
});

describe('GIFT_WRAP', () => {
  it('GIFT_WRAP=false turns gift wrap off', async () => {
    await withServer({ GIFT_WRAP: 'false' }, async (server) => {
      expect((await getJson(`${server.baseUrl}/features`)).body.giftWrap).toBe(false);
      expect((await postJson(`${server.baseUrl}/checkout`, { ...SMALL_BASKET, giftWrap: true })).status).toBe(400);
    });
  });
});
