import { defineConfig } from 'vitest/config';

// Set test environment variables BEFORE any modules are loaded
// This ensures they take precedence over .env file values
if (process.env.NODE_ENV !== 'production') {
  process.env.NODE_ENV = 'test';
}
// Force test secrets - these must match what testHelpers.js uses
process.env.JWT_SECRET = 'test-secret-key';
process.env.SESSION_SECRET = 'test-session-secret';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        '*.config.js',
        '*.config.mjs',
        'vitest.config.mjs',
      ],
    },
    testTimeout: 10000,
  },
});

