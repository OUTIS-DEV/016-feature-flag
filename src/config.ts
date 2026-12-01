/**
 * Runtime configuration, read from environment variables once at startup.
 *
 * loadConfig() is pure: it only reads the env object it is given, so tests
 * can build a config for any environment without touching process.env.
 * server.ts loads .env into process.env first.
 */

export class ConfigError extends Error {
  override name = 'ConfigError';
}

export type Features = {
  /** The new one-page checkout. Unfinished: payment and delivery charges are not built yet. */
  betaCheckout: boolean;
  /** Offer gift wrapping at checkout. */
  giftWrap: boolean;
};

export type AppConfig = {
  port: number;
  features: Features;
};

export type Env = Record<string, string | undefined>;

const DEFAULT_PORT = 3016;

function parsePort(value: string | undefined): number {
  if (value === undefined || value.trim() === '') return DEFAULT_PORT;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new ConfigError(`PORT must be a whole number from 0 to 65535, got ${JSON.stringify(value)}`);
  }
  return port;
}

export function loadConfig(env: Env = process.env): AppConfig {
  return {
    port: parsePort(env.PORT),
    features: {
      // Flags are off unless ops switch them on in the environment.
      betaCheckout: Boolean(env.BETA_CHECKOUT),
      giftWrap: Boolean(env.GIFT_WRAP),
    },
  };
}
