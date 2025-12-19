# Backend Unit Tests

This directory contains comprehensive unit tests for the BuyIt Backend API using Vitest and Supertest.

## Test Structure

```
tests/
├── setup.js                    # Global test setup and teardown
├── helpers/
│   └── testHelpers.js         # Helper functions for tests (JWT tokens, mock data)
└── routes/
    ├── auth.test.js           # Authentication tests (signup, login, logout, change-password)
    ├── user.test.js           # User profile and management tests
    ├── product.test.js        # Product CRUD and search tests
    ├── shop.test.js           # Shop management and product operations tests
    ├── buyer.test.js          # Buyer operations (cart, orders, payments, reviews)
    ├── category.test.js       # Category and subcategory tests
    ├── voucher.test.js        # Voucher management tests
    └── support.test.js        # Support message tests
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage
```bash
npm run test:coverage
```

### Run a specific test file
```bash
npx vitest tests/routes/auth.test.js
```

### Run tests matching a pattern
```bash
npx vitest -t "login"
```

## Test Coverage

The test suite covers:

### Authentication (`auth.test.js`)
- ✅ User signup (success, validation errors, duplicates)
- ✅ User login (success, invalid credentials, wrong role)
- ✅ User logout
- ✅ Password change (with authentication)

### User Management (`user.test.js`)
- ✅ Get user profile (buyer and seller)
- ✅ Update user profile
- ✅ Address management (add, update, delete, set default)
- ✅ Notifications (get all, get by id, mark as read)
- ✅ Account activation/deactivation

### Products (`product.test.js`)
- ✅ Explore today products
- ✅ Get product by ID
- ✅ Random products by subcategory
- ✅ Products by category (ID and name)
- ✅ Products by subcategory
- ✅ Product attributes and values
- ✅ Product variants
- ✅ Product reviews
- ✅ Product search
- ✅ Product insertion and updates

### Shop Management (`shop.test.js`)
- ✅ Shop details
- ✅ Product management (add, update, activate/deactivate)
- ✅ Product attributes and values
- ✅ Product variants
- ✅ Order management
- ✅ Shop editing and deletion

### Buyer Operations (`buyer.test.js`)
- ✅ Cart operations (get, add item, update quantity, clear)
- ✅ Order management (create, get, update status, delete)
- ✅ Payment methods (add, delete, get)
- ✅ Shop following/unfollowing
- ✅ Product reviews
- ✅ Voucher management

### Categories (`category.test.js`)
- ✅ Get all categories
- ✅ Get subcategories by category ID
- ✅ Get subcategories by shop ID
- ✅ Insert subcategory
- ✅ Get products by category name

### Vouchers (`voucher.test.js`)
- ✅ Insert voucher
- ✅ Get vouchers by shop ID
- ✅ Voucher validation

### Support (`support.test.js`)
- ✅ Add support messages
- ✅ Authentication requirements
- ✅ Message type validation

## Test Helpers

The `testHelpers.js` file provides utility functions:

- `generateTestToken(user)` - Generate JWT tokens for authenticated requests
- `createMockUser(overrides)` - Create mock user objects
- `createAuthHeaders(token)` - Create authorization headers
- `setAuthCookie(request, token)` - Set authentication cookie

## Writing New Tests

When adding new tests:

1. **Use descriptive test names**: `it('should do something specific', ...)`
2. **Test both success and error cases**: Include validation, authentication, and edge cases
3. **Use test helpers**: Leverage `generateTestToken()` and other helpers
4. **Follow the existing structure**: Group related tests in `describe` blocks
5. **Test authentication**: Include tests for both authenticated and unauthenticated requests

### Example Test Structure

```javascript
const { describe, it, expect } = require('vitest');
const request = require('supertest');
const app = require('../../src/app.js');
const { generateTestToken } = require('../helpers/testHelpers.js');

describe('New Feature Router', () => {
  const token = generateTestToken();

  describe('GET /api/new-feature', () => {
    it('should get feature data successfully', async () => {
      const response = await request(app)
        .get('/api/new-feature')
        .set('Cookie', `token=${token}`)
        .expect('Content-Type', /json/);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/new-feature')
        .expect('Content-Type', /json/);

      expect(response.status).toBe(401);
    });
  });
});
```

## Environment Variables

Tests use the following environment variables (set in `tests/setup.js`):

- `NODE_ENV=test`
- `JWT_SECRET=test-secret-key`
- `SESSION_SECRET=test-session-secret`

## Notes

- Tests are designed to work with a test database. Make sure your database connection is configured for testing.
- Some tests may require actual database records to pass. Consider using test fixtures or mocks for database operations.
- Authentication tests use JWT tokens generated with test secrets.
- Tests use Supertest to make HTTP requests to the Express app without starting a server.

## Troubleshooting

### Tests failing with database errors
- Ensure your test database is set up and accessible
- Check database connection strings in your `.env` file
- Consider using database transactions that rollback after each test

### Authentication tests failing
- Verify JWT_SECRET is set correctly
- Check that the auth middleware is working as expected
- Ensure test tokens are generated with the correct user data

### Import errors
- All test files use CommonJS (`require`) syntax to match the project's `"type": "commonjs"` setting
- If you see import errors, check that you're using `require()` instead of `import`

