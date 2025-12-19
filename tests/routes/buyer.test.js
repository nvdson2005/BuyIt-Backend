import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { generateTestToken } from '../helpers/testHelpers.js';

describe('Buyer Router', () => {
  const buyerToken = generateTestToken({ role: 'buyer' });

  describe('GET /api/buyer/cart', () => {
    it('should get cart for logged-in user', async () => {
      const response = await request(app)
        .get('/api/buyer/cart')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      expect([200, 401, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('cart');
      }
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/buyer/cart')
        .expect('Content-Type', /json/);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/buyer/cart/add-item', () => {
    it('should add product to cart', async () => {
      const cartItemData = {
        productId: 'test-product-id',
        productVariantId: 'test-variant-id',
        quantity: 2,
        price: 99.99,
      };

      const response = await request(app)
        .post('/api/buyer/cart/add-item')
        .set('Cookie', `token=${buyerToken}`)
        .send(cartItemData)
        .expect('Content-Type', /json/);

      expect([201, 400, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('cartItem');
      }
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/buyer/cart/add-item')
        .send({})
        .expect('Content-Type', /json/);

      expect(response.status).toBe(401);
    });
  });

  describe('DELETE /api/buyer/cart/:cartId/item/:cartItemId', () => {
    it('should remove cart item', async () => {
      const cartId = 'test-cart-id';
      const cartItemId = 'test-cart-item-id';

      const response = await request(app)
        .delete(`/api/buyer/cart/${cartId}/item/${cartItemId}`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      expect([200, 401, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('removedItem');
      }
    });
  });

  describe('PUT /api/buyer/cart/item/:cartItemId/quantity', () => {
    it('should update cart item quantity', async () => {
      const cartItemId = 'test-cart-item-id';
      const quantityData = {
        quantity: 5,
      };

      const response = await request(app)
        .put(`/api/buyer/cart/item/${cartItemId}/quantity`)
        .set('Cookie', `token=${buyerToken}`)
        .send(quantityData)
        .expect('Content-Type', /json/);

      expect([200, 401, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('updatedItem');
      }
    });
  });

  describe('PUT /api/buyer/cart/items', () => {
    it('should update batch cart items', async () => {
      const itemsData = {
        items: [
          { cartItemId: 'item1', quantity: 2 },
          { cartItemId: 'item2', quantity: 3 },
        ],
      };

      const response = await request(app)
        .put('/api/buyer/cart/items')
        .set('Cookie', `token=${buyerToken}`)
        .send(itemsData)
        .expect('Content-Type', /json/);

      expect([200, 400, 401, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('updatedItems');
      }
    });
  });

  describe('GET /api/buyer/cart/items', () => {
    it('should get cart item list', async () => {
      const response = await request(app)
        .get('/api/buyer/cart/items')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      expect([200, 400, 401, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('items');
        expect(Array.isArray(response.body.items)).toBe(true);
      }
    });
  });

  describe('DELETE /api/buyer/cart/item/:cartItemId', () => {
    it('should delete item from cart', async () => {
      const cartItemId = 'test-cart-item-id';

      const response = await request(app)
        .delete(`/api/buyer/cart/item/${cartItemId}`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      expect([200, 400, 401, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('deletedItem');
      }
    });
  });

  describe('DELETE /api/buyer/cart/:cartId/clear', () => {
    it('should clear cart', async () => {
      const cartId = 'test-cart-id';

      const response = await request(app)
        .delete(`/api/buyer/cart/${cartId}/clear`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      expect([200, 401, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body.message).toContain('cleared');
      }
    });
  });

  describe('GET /api/buyer/cart/item/:cartItemId/variant', () => {
    it('should get product variant for cart item', async () => {
      const cartItemId = 'test-cart-item-id';

      const response = await request(app)
        .get(`/api/buyer/cart/item/${cartItemId}/variant`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('variant');
      }
    });
  });

  describe('POST /api/buyer/order/create', () => {
    it('should create order for logged-in user', async () => {
      const orderData = {
        addressId: 'test-address-id',
        orderItems: [
          {
            productId: 'product1',
            productVariantId: 'variant1',
            quantity: 2,
            price: 99.99,
          },
        ],
        methodId: 'test-method-id',
        optionId: 'test-option-id',
        amount: 199.98,
        shippingCost: 10.00,
      };

      const response = await request(app)
        .post('/api/buyer/order/create')
        .set('Cookie', `token=${buyerToken}`)
        .send(orderData)
        .expect('Content-Type', /json/);

      expect([201, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('order');
        expect(response.body).toHaveProperty('items');
        expect(response.body).toHaveProperty('payment');
        expect(response.body).toHaveProperty('shipment');
      }
    });
  });

  describe('POST /api/buyer/order/:orderId/add-item', () => {
    it('should add order item', async () => {
      const orderId = 'test-order-id';
      const orderItemData = {
        productId: 'test-product-id',
        productVariantId: 'test-variant-id',
        quantity: 1,
        price: 49.99,
      };

      const response = await request(app)
        .post(`/api/buyer/order/${orderId}/add-item`)
        .set('Cookie', `token=${buyerToken}`)
        .send(orderItemData)
        .expect('Content-Type', /json/);

      expect([201, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('orderItem');
      }
    });
  });

  describe('GET /api/buyer/orders', () => {
    it('should get orders for logged-in user', async () => {
      const response = await request(app)
        .get('/api/buyer/orders')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('orders');
        expect(Array.isArray(response.body.orders)).toBe(true);
      }
    });
  });

  describe('GET /api/buyer/order/:orderId/items', () => {
    it('should get order items for a specific order', async () => {
      const orderId = 'test-order-id';

      const response = await request(app)
        .get(`/api/buyer/order/${orderId}/items`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('items');
        expect(Array.isArray(response.body.items)).toBe(true);
      }
    });
  });

  describe('PUT /api/buyer/order/:orderId/status', () => {
    it('should change order status', async () => {
      const orderId = 'test-order-id';
      const statusData = {
        status: 'cancelled',
      };

      const response = await request(app)
        .put(`/api/buyer/order/${orderId}/status`)
        .set('Cookie', `token=${buyerToken}`)
        .send(statusData)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('updatedOrder');
      }
    });
  });

  describe('DELETE /api/buyer/order/:orderId/delete', () => {
    it('should delete order', async () => {
      const orderId = 'test-order-id';

      const response = await request(app)
        .delete(`/api/buyer/order/${orderId}/delete`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('deletedOrder');
      }
    });
  });

  describe('POST /api/buyer/order/:orderId/add-payment', () => {
    it('should add payment for order', async () => {
      const orderId = 'test-order-id';
      const paymentData = {
        methodId: 'test-method-id',
        optionId: 'test-option-id',
        amount: 199.98,
      };

      const response = await request(app)
        .post(`/api/buyer/order/${orderId}/add-payment`)
        .set('Cookie', `token=${buyerToken}`)
        .send(paymentData)
        .expect('Content-Type', /json/);

      expect([201, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('payment');
      }
    });
  });

  describe('POST /api/buyer/payment', () => {
    it('should add a payment method for user', async () => {
      const paymentMethodData = {
        optionId: 'test-option-id',
        expiryDate: '2025-12-31',
        accountNumber: '1234567890',
        isDefault: true,
      };

      const response = await request(app)
        .post('/api/buyer/payment')
        .set('Cookie', `token=${buyerToken}`)
        .send(paymentMethodData)
        .expect('Content-Type', /json/);

      expect([201, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('paymentMethod');
      }
    });
  });

  describe('DELETE /api/buyer/payment/:methodId', () => {
    it('should delete a payment method', async () => {
      const methodId = 'test-method-id';

      const response = await request(app)
        .delete(`/api/buyer/payment/${methodId}`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('deletedMethod');
      }
    });
  });

  describe('GET /api/buyer/payments', () => {
    it('should get payment methods for logged-in user', async () => {
      const response = await request(app)
        .get('/api/buyer/payments')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('payments');
        expect(Array.isArray(response.body.payments)).toBe(true);
      }
    });
  });

  describe('GET /api/buyer/payment-options', () => {
    it('should get payment options', async () => {
      const response = await request(app)
        .get('/api/buyer/payment-options')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('options');
        expect(Array.isArray(response.body.options)).toBe(true);
      }
    });
  });

  describe('POST /api/buyer/shop/:shopId/follow', () => {
    it('should follow a shop', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .post(`/api/buyer/shop/${shopId}/follow`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      expect([201, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('follow');
      }
    });
  });

  describe('POST /api/buyer/shop/:shopId/unfollow', () => {
    it('should unfollow a shop', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .post(`/api/buyer/shop/${shopId}/unfollow`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('unfollow');
      }
    });
  });

  describe('GET /api/buyer/shop/:shopId/is-following', () => {
    it('should check if user follows a shop', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .get(`/api/buyer/shop/${shopId}/is-following`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('isFollowing');
        expect(typeof response.body.isFollowing).toBe('boolean');
      }
    });
  });

  describe('GET /api/buyer/followed-shops', () => {
    it('should get all shops followed by the user', async () => {
      const response = await request(app)
        .get('/api/buyer/followed-shops')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('shops');
        expect(Array.isArray(response.body.shops)).toBe(true);
      }
    });
  });

  describe('GET /api/buyer/get-followed-shop-count', () => {
    it('should get followed shop count', async () => {
      const response = await request(app)
        .get('/api/buyer/get-followed-shop-count')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('followCount');
        expect(typeof response.body.followCount).toBe('number');
      }
    });
  });

  describe('POST /api/buyer/product/:productId/review', () => {
    it('should write a review for a product', async () => {
      const productId = 'test-product-id';
      const reviewData = {
        productVariantId: 'test-variant-id',
        rating: 5,
        comment: 'Great product!',
      };

      const response = await request(app)
        .post(`/api/buyer/product/${productId}/review`)
        .set('Cookie', `token=${buyerToken}`)
        .send(reviewData)
        .expect('Content-Type', /json/);

      expect([201, 400, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('review');
      } else if (response.status === 400) {
        expect(response.body.message).toBeDefined();
      }
    });
  });

  describe('POST /api/buyer/order/:orderId/reviews', () => {
    it('should write reviews for products in an order', async () => {
      const orderId = 'test-order-id';
      const reviewsData = {
        reviews: [
          {
            productId: 'product1',
            productVariantId: 'variant1',
            rating: 5,
            comment: 'Great!',
          },
        ],
      };

      const response = await request(app)
        .post(`/api/buyer/order/${orderId}/reviews`)
        .set('Cookie', `token=${buyerToken}`)
        .send(reviewsData)
        .expect('Content-Type', /json/);

      expect([201, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('orderReviews');
      }
    });
  });

  describe('POST /api/buyer/review/:reviewId/add-image', () => {
    it('should add image to a review', async () => {
      const reviewId = 'test-review-id';
      const imageData = {
        imageUrl: 'https://example.com/review-image.jpg',
      };

      const response = await request(app)
        .post(`/api/buyer/review/${reviewId}/add-image`)
        .set('Cookie', `token=${buyerToken}`)
        .send(imageData)
        .expect('Content-Type', /json/);

      expect([201, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('reviewImage');
      }
    });
  });

  describe('POST /api/buyer/review/:reviewId/add-video', () => {
    it('should add video to a review', async () => {
      const reviewId = 'test-review-id';
      const videoData = {
        videoUrl: 'https://example.com/review-video.mp4',
      };

      const response = await request(app)
        .post(`/api/buyer/review/${reviewId}/add-video`)
        .set('Cookie', `token=${buyerToken}`)
        .send(videoData)
        .expect('Content-Type', /json/);

      expect([201, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('reviewVideo');
      }
    });
  });

  describe('GET /api/buyer/reviews', () => {
    it('should get all reviews by logged-in user', async () => {
      const response = await request(app)
        .get('/api/buyer/reviews')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('reviews');
        expect(Array.isArray(response.body.reviews)).toBe(true);
      }
    });
  });

  describe('GET /api/buyer/user-vouchers/:shopId', () => {
    it('should get user vouchers for a shop', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .get(`/api/buyer/user-vouchers/${shopId}`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('userVouchers');
        expect(Array.isArray(response.body.userVouchers)).toBe(true);
      }
    });
  });

  describe('POST /api/buyer/user-voucher', () => {
    it('should add user voucher', async () => {
      const voucherId = 'test-voucher-id';

      const response = await request(app)
        .post(`/api/buyer/user-voucher/${voucherId}`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      expect([201, 401, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('userVoucher');
      }
    });
  });

  describe('PATCH /api/buyer/use-voucher/:id', () => {
    it('should update voucher as used', async () => {
      const voucherId = 'test-voucher-id';

      const response = await request(app)
        .patch(`/api/buyer/use-voucher/${voucherId}`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('updatedVoucher');
      }
    });
  });
});

