# Test Suite Summary

This document provides a quick overview of all unit tests created for the BuyIt Backend.

## Test Files Created

### 1. **tests/routes/auth.test.js** - Authentication Tests
- ✅ POST /api/signup - User registration
- ✅ POST /api/login - User authentication
- ✅ POST /api/logout - User logout
- ✅ PUT /api/change-password - Password change

**Total: 12 test cases**

### 2. **tests/routes/user.test.js** - User Management Tests
- ✅ GET /api/user/profile - Get user profile
- ✅ PUT /api/user/profile - Update user profile
- ✅ POST /api/user/address - Add address
- ✅ PUT /api/user/address/:addressId - Update address
- ✅ DELETE /api/user/address/:addressId - Delete address
- ✅ GET /api/user/addresses - Get all addresses
- ✅ PUT /api/user/set-default-address/:addressId - Set default address
- ✅ GET /api/user/notifications - Get notifications
- ✅ GET /api/user/notification/:notificationId - Get notification by ID
- ✅ PUT /api/user/notifications/read - Mark notifications as read
- ✅ PUT /api/user/profile/activate - Deactivate account
- ✅ PUT /api/user/profile/reactivate - Reactivate account

**Total: 12+ test cases**

### 3. **tests/routes/product.test.js** - Product Tests
- ✅ GET /api/products/explore-today - Get featured products
- ✅ GET /api/products/info/:id - Get product by ID
- ✅ GET /api/products/random/:subCategoryId - Get random products
- ✅ GET /api/products/category/get-by-id/:categoryId - Products by category ID
- ✅ GET /api/products/category/get-by-name/:categoryName - Products by category name
- ✅ GET /api/products/subcategory/:subCategoryId - Products by subcategory
- ✅ GET /api/products/get-attributes/:id - Get product attributes
- ✅ GET /api/products/attribute/:attributeId/values - Get attribute values
- ✅ POST /api/products/variant - Get product variant
- ✅ GET /api/products/get-variants/:productId - Get product variants
- ✅ GET /api/products/:id/reviews - Get product reviews
- ✅ POST /api/products/insert_product - Insert product
- ✅ POST /api/products/insert_variants - Insert variants
- ✅ GET /api/products/get-by-shopid/:id - Products by shop
- ✅ PATCH /api/products/update_onsale/:product_id - Update on sale status
- ✅ PATCH /api/products/update_saleprice/:product_id/:sale_price - Update sale price
- ✅ GET /api/products/search - Search products
- ✅ GET /api/products/get-by-items/:item_ids - Products by item IDs

**Total: 20+ test cases**

### 4. **tests/routes/shop.test.js** - Shop Management Tests
- ✅ GET /api/shop/get-detail/:shopId - Get shop details
- ✅ POST /api/shop/:shopId/add-product - Add product to shop
- ✅ PUT /api/shop/update-product/:productId - Update product
- ✅ POST /api/shop/add-product-attribute - Add product attribute
- ✅ PUT /api/shop/update-product-attribute/:attributeId - Update attribute
- ✅ POST /api/shop/add-product-attribute-value - Add attribute value
- ✅ PUT /api/shop/update-product-attribute-value/:attributeValueId - Update attribute value
- ✅ GET /api/shop/product/:productId/attributes - Get attributes by product
- ✅ GET /api/shop/attribute/:attributeId/values - Get attribute values
- ✅ POST /api/shop/add-product-variant - Add product variant
- ✅ PUT /api/shop/update-product-variant/:productVariantId - Update variant
- ✅ POST /api/shop/link-attribute-value-to-variant - Link attribute to variant
- ✅ POST /api/shop/get-product-variant - Get variant by attributes
- ✅ GET /api/shop/product/:productId/variants - Get variants by product
- ✅ PUT /api/shop/edit-detail/:shopId - Edit shop details
- ✅ DELETE /api/shop/delete-shop/:shopId - Delete shop
- ✅ GET /api/shop/orders/:shopId - Get shop orders
- ✅ PATCH /api/shop/product-isactive/:productId - Update product active status
- ✅ PATCH /api/shop/order/:orderId/status - Update order status
- ✅ GET /api/shop/get-products/:shopId - Get products by shop

**Total: 20 test cases**

### 5. **tests/routes/buyer.test.js** - Buyer Operations Tests
- ✅ GET /api/buyer/cart - Get cart
- ✅ POST /api/buyer/cart/add-item - Add item to cart
- ✅ DELETE /api/buyer/cart/:cartId/item/:cartItemId - Remove cart item
- ✅ PUT /api/buyer/cart/item/:cartItemId/quantity - Update cart item quantity
- ✅ PUT /api/buyer/cart/items - Update batch cart items
- ✅ GET /api/buyer/cart/items - Get cart items
- ✅ DELETE /api/buyer/cart/item/:cartItemId - Delete cart item
- ✅ DELETE /api/buyer/cart/:cartId/clear - Clear cart
- ✅ GET /api/buyer/cart/item/:cartItemId/variant - Get cart item variant
- ✅ POST /api/buyer/order/create - Create order
- ✅ POST /api/buyer/order/:orderId/add-item - Add order item
- ✅ GET /api/buyer/orders - Get user orders
- ✅ GET /api/buyer/order/:orderId/items - Get order items
- ✅ PUT /api/buyer/order/:orderId/status - Change order status
- ✅ DELETE /api/buyer/order/:orderId/delete - Delete order
- ✅ POST /api/buyer/order/:orderId/add-payment - Add payment
- ✅ POST /api/buyer/payment - Add payment method
- ✅ DELETE /api/buyer/payment/:methodId - Delete payment method
- ✅ GET /api/buyer/payments - Get payment methods
- ✅ GET /api/buyer/payment-options - Get payment options
- ✅ POST /api/buyer/shop/:shopId/follow - Follow shop
- ✅ POST /api/buyer/shop/:shopId/unfollow - Unfollow shop
- ✅ GET /api/buyer/shop/:shopId/is-following - Check follow status
- ✅ GET /api/buyer/followed-shops - Get followed shops
- ✅ GET /api/buyer/get-followed-shop-count - Get follow count
- ✅ POST /api/buyer/product/:productId/review - Write product review
- ✅ POST /api/buyer/order/:orderId/reviews - Write order reviews
- ✅ POST /api/buyer/review/:reviewId/add-image - Add review image
- ✅ POST /api/buyer/review/:reviewId/add-video - Add review video
- ✅ GET /api/buyer/reviews - Get user reviews
- ✅ GET /api/buyer/user-vouchers/:shopId - Get user vouchers
- ✅ POST /api/buyer/user-voucher - Add user voucher
- ✅ PATCH /api/buyer/use-voucher/:id - Use voucher

**Total: 33+ test cases**

### 6. **tests/routes/category.test.js** - Category Tests
- ✅ GET /api/category/fetch - Get all categories
- ✅ GET /api/category/fetch_subcategory/:categoryId - Get subcategories by category
- ✅ GET /api/category/subcategories/:shopId - Get subcategories by shop
- ✅ POST /api/category/insert_subcategory - Insert subcategory
- ✅ GET /api/category/products/:categoryName - Get products by category name

**Total: 6+ test cases**

### 7. **tests/routes/voucher.test.js** - Voucher Tests
- ✅ POST /api/voucher/insert_voucher - Insert voucher
- ✅ GET /api/voucher/get-by-shopId/:shopId - Get vouchers by shop

**Total: 4+ test cases**

### 8. **tests/routes/support.test.js** - Support Tests
- ✅ POST /api/support/add-message - Add support message

**Total: 6+ test cases**

## Configuration Files

- ✅ **vitest.config.js** - Vitest configuration
- ✅ **tests/setup.js** - Global test setup
- ✅ **tests/helpers/testHelpers.js** - Test utility functions
- ✅ **tests/README.md** - Comprehensive test documentation

## Test Statistics

- **Total Test Files**: 8 route test files
- **Estimated Total Test Cases**: 100+ individual test cases
- **Coverage**: All major API endpoints
- **Authentication**: All protected routes tested with and without auth
- **Error Handling**: Validation and error cases included

## Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm run test:coverage

# UI mode
npm run test:ui
```

## Next Steps

1. **Database Setup**: Configure a test database or use mocks for database operations
2. **Test Data**: Create fixtures or seed data for consistent test results
3. **Integration Tests**: Consider adding integration tests that test full workflows
4. **Mocking**: Add mocks for external services if needed
5. **CI/CD**: Integrate tests into your CI/CD pipeline

## Notes

- Tests use CommonJS syntax to match the project configuration
- All tests use Supertest for HTTP testing
- JWT authentication is handled via test helpers
- Tests are designed to be independent and can run in any order

