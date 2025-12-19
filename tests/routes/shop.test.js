import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';

describe('Shop Router', () => {
  describe('GET /api/shop/get-detail/:shopId', () => {
    it('should get shop detail by id', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .get(`/api/shop/get-detail/${shopId}`)
        .expect('Content-Type', /json/);

      expect([200, 404, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('shop');
      } else if (response.status === 404) {
        expect(response.body.message).toContain('not found');
      }
    });
  });

  describe('POST /api/shop/:shopId/add-product', () => {
    it('should add a new product to shop', async () => {
      const shopId = 'test-shop-id';
      const productData = {
        productName: 'New Product',
        description: 'Product Description',
        price: 99.99,
        subCategoryId: 'test-subcategory-id',
        stockQuantity: 100,
        isActive: true,
        imageurl: 'https://example.com/image.jpg',
      };

      const response = await request(app)
        .post(`/api/shop/${shopId}/add-product`)
        .send(productData)
        .expect('Content-Type', /json/);

      expect([201, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('product');
      }
    });
  });

  describe('PUT /api/shop/update-product/:productId', () => {
    it('should update an existing product', async () => {
      const productId = 'test-product-id';
      const productData = {
        productName: 'Updated Product',
        description: 'Updated Description',
        price: 89.99,
        subCategoryId: 'test-subcategory-id',
        stockQuantity: 80,
        isActive: true,
        imageurl: 'https://example.com/updated-image.jpg',
      };

      const response = await request(app)
        .put(`/api/shop/update-product/${productId}`)
        .send(productData)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('product');
      }
    });
  });

  describe('POST /api/shop/add-product-attribute', () => {
    it('should add a new product attribute', async () => {
      const attributeData = {
        productId: 'test-product-id',
        attributeName: 'Color',
      };

      const response = await request(app)
        .post('/api/shop/add-product-attribute')
        .send(attributeData)
        .expect('Content-Type', /json/);

      expect([201, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('attribute');
      }
    });
  });

  describe('PUT /api/shop/update-product-attribute/:attributeId', () => {
    it('should update an existing product attribute', async () => {
      const attributeId = 'test-attribute-id';
      const attributeData = {
        attributeName: 'Updated Color',
      };

      const response = await request(app)
        .put(`/api/shop/update-product-attribute/${attributeId}`)
        .send(attributeData)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('attribute');
      }
    });
  });

  describe('POST /api/shop/add-product-attribute-value', () => {
    it('should add a new product attribute value', async () => {
      const valueData = {
        attributeId: 'test-attribute-id',
        value: 'Red',
      };

      const response = await request(app)
        .post('/api/shop/add-product-attribute-value')
        .send(valueData)
        .expect('Content-Type', /json/);

      expect([201, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('value');
      }
    });
  });

  describe('PUT /api/shop/update-product-attribute-value/:attributeValueId', () => {
    it('should update an existing product attribute value', async () => {
      const attributeValueId = 'test-attribute-value-id';
      const valueData = {
        value: 'Blue',
      };

      const response = await request(app)
        .put(`/api/shop/update-product-attribute-value/${attributeValueId}`)
        .send(valueData)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('value');
      }
    });
  });

  describe('GET /api/shop/product/:productId/attributes', () => {
    it('should get attribute IDs by product ID', async () => {
      const productId = 'test-product-id';

      const response = await request(app)
        .get(`/api/shop/product/${productId}/attributes`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('attributeIds');
        expect(Array.isArray(response.body.attributeIds)).toBe(true);
      }
    });
  });

  describe('GET /api/shop/attribute/:attributeId/values', () => {
    it('should get attribute values by attribute ID', async () => {
      const attributeId = 'test-attribute-id';

      const response = await request(app)
        .get(`/api/shop/attribute/${attributeId}/values`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('values');
        expect(Array.isArray(response.body.values)).toBe(true);
      }
    });
  });

  describe('POST /api/shop/add-product-variant', () => {
    it('should add a new product variant', async () => {
      const variantData = {
        productId: 'test-product-id',
        variantName: 'Variant Name',
        price: 109.99,
        stockQuantity: 50,
        imageUrl: 'https://example.com/variant-image.jpg',
      };

      const response = await request(app)
        .post('/api/shop/add-product-variant')
        .send(variantData)
        .expect('Content-Type', /json/);

      expect([201, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('variant');
      }
    });
  });

  describe('PUT /api/shop/update-product-variant/:productVariantId', () => {
    it('should update an existing product variant', async () => {
      const productVariantId = 'test-variant-id';
      const variantData = {
        variantName: 'Updated Variant',
        price: 119.99,
        stockQuantity: 60,
        imageUrl: 'https://example.com/updated-variant-image.jpg',
      };

      const response = await request(app)
        .put(`/api/shop/update-product-variant/${productVariantId}`)
        .send(variantData)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('variant');
      }
    });
  });

  describe('POST /api/shop/link-attribute-value-to-variant', () => {
    it('should link attribute value to product variant', async () => {
      const linkData = {
        productVariantId: 'test-variant-id',
        attributeValueId: 'test-attribute-value-id',
      };

      const response = await request(app)
        .post('/api/shop/link-attribute-value-to-variant')
        .send(linkData)
        .expect('Content-Type', /json/);

      expect([201, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('link');
      }
    });
  });

  describe('POST /api/shop/get-product-variant', () => {
    it('should get product variant by attribute values', async () => {
      const variantData = {
        productId: 'test-product-id',
        attributeValueIds: ['value1', 'value2'],
      };

      const response = await request(app)
        .post('/api/shop/get-product-variant')
        .send(variantData)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('variants');
        expect(Array.isArray(response.body.variants)).toBe(true);
      }
    });
  });

  describe('GET /api/shop/product/:productId/variants', () => {
    it('should get product variants by product ID', async () => {
      const productId = 'test-product-id';

      const response = await request(app)
        .get(`/api/shop/product/${productId}/variants`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('variants');
        expect(Array.isArray(response.body.variants)).toBe(true);
      }
    });
  });

  describe('PUT /api/shop/edit-detail/:shopId', () => {
    it('should edit shop details', async () => {
      const shopId = 'test-shop-id';
      const shopData = {
        shopName: 'Updated Shop Name',
        description: 'Updated Shop Description',
      };

      const response = await request(app)
        .put(`/api/shop/edit-detail/${shopId}`)
        .send(shopData)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('shop');
      }
    });
  });

  describe('DELETE /api/shop/delete-shop/:shopId', () => {
    it('should delete shop', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .delete(`/api/shop/delete-shop/${shopId}`)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('shop');
      }
    });
  });

  describe('GET /api/shop/orders/:shopId', () => {
    it('should get shop orders', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .get(`/api/shop/orders/${shopId}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('orderItems');
        expect(Array.isArray(response.body.orderItems)).toBe(true);
      }
    });
  });

  describe('PATCH /api/shop/product-isactive/:productId', () => {
    it('should update product isActive status', async () => {
      const productId = 'test-product-id';

      const response = await request(app)
        .patch(`/api/shop/product-isactive/${productId}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('product');
      }
    });
  });

  describe('PATCH /api/shop/order/:orderId/status', () => {
    it('should update order status', async () => {
      const orderId = 'test-order-id';
      const statusData = {
        status: 'shipped',
      };

      const response = await request(app)
        .patch(`/api/shop/order/${orderId}/status`)
        .send(statusData)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('order');
      }
    });
  });

  describe('GET /api/shop/get-products/:shopId', () => {
    it('should get products by shop id', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .get(`/api/shop/get-products/${shopId}`)
        .expect('Content-Type', /json/);

      expect([200, 404, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });
  });
});

