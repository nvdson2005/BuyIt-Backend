import jwt from 'jsonwebtoken';

// Use the same secret as the app for consistency
// This must match what's set in vitest.config.mjs and what the app uses
// The app uses: process.env.JWT_SECRET || process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production'
// For tests, we set JWT_SECRET='test-secret-key' in vitest.config.mjs
const JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key';

/**
 * Generate a test JWT token
 * @param {Object} user - User object with id, username, role, cartId
 * @returns {string} JWT token
 */
export function generateTestToken(user = {}) {
  const defaultUser = {
    id: 'test-user-id',
    username: 'testuser',
    role: 'buyer',
    cartId: 'test-cart-id',
    ...user,
  };
  
  return jwt.sign(defaultUser, JWT_SECRET, { expiresIn: '24h' });
}

/**
 * Create a mock user object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock user object
 */
export function createMockUser(overrides = {}) {
  return {
    id: 'test-user-id',
    username: 'testuser',
    email: 'test@example.com',
    role: 'buyer',
    cartId: 'test-cart-id',
    ...overrides,
  };
}

/**
 * Create request headers with authentication
 * @param {string} token - JWT token
 * @returns {Object} Headers object
 */
export function createAuthHeaders(token) {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Create request with cookie authentication
 * @param {Object} request - Supertest request object
 * @param {string} token - JWT token
 * @returns {Object} Request object with cookie set
 */
export function setAuthCookie(request, token) {
  return request.set('Cookie', `token=${token}`);
}

