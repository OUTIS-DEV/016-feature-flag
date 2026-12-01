/**
 * Prints the configuration the API would start with, without starting it.
 * Reads .env like the server does; variables set on the command line win:
 *
 *   npm run show-config
 *   BETA_CHECKOUT=0 npm run show-config
 */
import { ConfigError, loadConfig } from '../src/config.js';

try {
  process.loadEnvFile(process.env.ENV_FILE ?? '.env');
} catch {
  // No .env: the process environment and defaults apply.
}

const raw = { PORT: process.env.PORT, BETA_CHECKOUT: process.env.BETA_CHECKOUT, GIFT_WRAP: process.env.GIFT_WRAP };
console.log('environment (strings):', raw);
try {
  console.log('config (typed):       ', loadConfig(process.env));
} catch (error) {
  if (!(error instanceof ConfigError)) throw error;
  console.error(`invalid configuration: ${error.message}`);
  process.exitCode = 1;
}
