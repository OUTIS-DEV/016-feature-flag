import type { AddressInfo } from 'node:net';
import { createApp } from './app.js';
import { ConfigError, loadConfig, type AppConfig } from './config.js';
import { logger } from './logger.js';

// Node 20.12+ reads .env without extra dependencies. Variables that are
// already set in the process environment win. A missing file is fine.
try {
  process.loadEnvFile(process.env.ENV_FILE ?? '.env');
} catch {
  // Defaults and the process environment apply.
}

// What the deployment actually handed us, as raw strings.
const REPORTED = ['NODE_ENV', 'PORT', 'BETA_CHECKOUT', 'GIFT_WRAP'] as const;
logger.info('environment', Object.fromEntries(REPORTED.map((name) => [name, process.env[name] ?? null])));

let config: AppConfig;
try {
  config = loadConfig(process.env);
} catch (error) {
  if (error instanceof ConfigError) {
    logger.error('invalid configuration, refusing to start', { reason: error.message });
    process.exit(1);
  }
  throw error;
}

// What the app made of it.
logger.info('features', config.features);

const server = createApp(config).listen(config.port, '127.0.0.1', () => {
  const { port } = server.address() as AddressInfo;
  logger.info('shop API listening', { url: `http://127.0.0.1:${port}` });
});
