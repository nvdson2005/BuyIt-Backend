import { beforeAll, afterAll, beforeEach, afterEach } from 'vitest';

// Setup before all tests
beforeAll(() => {
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret-key';
  process.env.SESSION_SECRET = 'test-session-secret';
});

// Cleanup after all tests
afterAll(() => {
  // Clean up any global test state
  process.env.NODE_ENV = 'development';
  process.env.JWT_SECRET = '';
  process.env.SESSION_SECRET = '';
  // console.group('Cleaned up test environment variables');
  // console.info('NODE_ENV:', process.env.NODE_ENV);
  // console.info('JWT_SECRET:', process.env.JWT_SECRET);
  // console.info('SESSION_SECRET:', process.env.SESSION_SECRET);
  // console.groupEnd();
});

// Setup before each test
beforeEach(() => {
  // Reset any test-specific state
  // console.group('Setup before each test');
  // console.info('NODE_ENV:', process.env.NODE_ENV);
  // console.info('JWT_SECRET:', process.env.JWT_SECRET);
  // console.info('SESSION_SECRET:', process.env.SESSION_SECRET);
  // console.groupEnd();
});

// Cleanup after each test
afterEach(() => {
  // Clean up after each test
  // console.group('Cleanup after each test');
  // console.info('NODE_ENV:', process.env.NODE_ENV);
  // console.info('JWT_SECRET:', process.env.JWT_SECRET);
  // console.info('SESSION_SECRET:', process.env.SESSION_SECRET);
  // console.groupEnd();
});

