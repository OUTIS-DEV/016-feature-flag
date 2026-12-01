import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.spec.ts'],
    // feature-flags.spec.ts starts the real server once per case.
    testTimeout: 30000,
  },
});
