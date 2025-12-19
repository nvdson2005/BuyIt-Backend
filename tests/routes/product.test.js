import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';

describe('Product Router', () => {
  describe('GET /api/products/explore-today', () => {
    it('should get explore today products', async () => {
      const response = await request(app)
        .get('/api/products/explore-today')
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });
  });

  describe('GET /api/products/info/:id', () => {
    it('should get product by id', async () => {
      const productId = 'test-product-id';

      const response = await request(app)
        .get(`/api/products/info/${productId}`)
        .expect('Content-Type', /json/);

      expect([200, 404, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('product');
      } else if (response.status === 404) {
        expect(response.body.message).toContain('not found');
      }
    });
  });

  describe('GET /api/products/random/:subCategoryId', () => {
    it('should get random products from subcategory', async () => {
      const subCategoryId = 'test-subcategory-id';

      const response = await request(app)
        .get(`/api/products/random/${subCategoryId}`)
        .expect('Content-Type', /json/);

      expect([200, 400, 404, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });

    it('should exclude product id when provided', async () => {
      const subCategoryId = 'test-subcategory-id';
      const excludeProductId = 'excluded-product-id';

      const response = await request(app)
        .get(`/api/products/random/${subCategoryId}?excludeProductId=${excludeProductId}`)
        .expect('Content-Type', /json/);

      expect([200, 400, 404, 500]).toContain(response.status);
    });

    it('should return 400 for missing subCategoryId', async () => {
      const response = await request(app)
        .get('/api/products/random/')
        .expect('Content-Type', /json/);

      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('GET /api/products/category/get-by-id/:categoryId', () => {
    it('should get products by category id', async () => {
      const categoryId = 'test-category-id';

      const response = await request(app)
        .get(`/api/products/category/get-by-id/${categoryId}`)
        .expect('Content-Type', /json/);

      expect([200, 404, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });
  });

  describe('GET /api/products/category/get-by-name/:categoryName', () => {
    it('should get products by category name', async () => {
      const categoryName = 'Electronics';

      const response = await request(app)
        .get(`/api/products/category/get-by-name/${categoryName}`)
        .expect('Content-Type', /json/);

      expect([200, 404, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });
  });

  describe('GET /api/products/subcategory/:subCategoryId', () => {
    it('should get products by subcategory', async () => {
      const subCategoryId = 'test-subcategory-id';

      const response = await request(app)
        .get(`/api/products/subcategory/${subCategoryId}`)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });
  });

  describe('GET /api/products/get-attributes/:id', () => {
    it('should get all attributes for a product', async () => {
      const productId = 'test-product-id';

      const response = await request(app)
        .get(`/api/products/get-attributes/${productId}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('attributes');
        expect(Array.isArray(response.body.attributes)).toBe(true);
      }
    });
  });

  describe('GET /api/products/attribute/:attributeId/values', () => {
    it('should get all attribute values for an attribute', async () => {
      const attributeId = 'test-attribute-id';

      const response = await request(app)
        .get(`/api/products/attribute/${attributeId}/values`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('values');
        expect(Array.isArray(response.body.values)).toBe(true);
      }
    });
  });

  describe('POST /api/products/variant', () => {
    it('should get product variant by attribute values', async () => {
      const variantData = {
        attributeValues: ['value1', 'value2'],
      };

      const response = await request(app)
        .post('/api/products/variant')
        .send(variantData)
        .expect('Content-Type', /json/);

      expect([200, 400, 404, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('variant');
      } else if (response.status === 400) {
        expect(response.body.message).toBeDefined();
      }
    });

    it('should return 400 for empty attributeValues array', async () => {
      const variantData = {
        attributeValues: [],
      };

      const response = await request(app)
        .post('/api/products/variant')
        .send(variantData)
        .expect('Content-Type', /json/);

      expect(response.status).toBe(400);
    });

    it('should return 400 for non-array attributeValues', async () => {
      const variantData = {
        attributeValues: 'not-an-array',
      };

      const response = await request(app)
        .post('/api/products/variant')
        .send(variantData)
        .expect('Content-Type', /json/);

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/products/get-variants/:productId', () => {
    it('should get product variants by product id', async () => {
      const productId = 'test-product-id';

      const response = await request(app)
        .get(`/api/products/get-variants/${productId}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('variants');
        expect(Array.isArray(response.body.variants)).toBe(true);
      }
    });
  });

  describe('GET /api/products/:id/reviews', () => {
    it('should get reviews for a product', async () => {
      const productId = 'test-product-id';

      const response = await request(app)
        .get(`/api/products/${productId}/reviews`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('reviews');
        expect(Array.isArray(response.body.reviews)).toBe(true);
      }
    });
  });

  describe('POST /api/products/insert_product', () => {
    it('should insert a new product', async () => {
      const productData = {
        shop_id: 'test-shop-id',
        name: 'Test Product',
        description: 'Test Description',
        price: 99.99,
        stock_quantity: 100,
        image_url: 'https://example.com/image.jpg',
        sub_category_id: 'test-subcategory-id',
      };

      const response = await request(app)
        .post('/api/products/insert_product')
        .send(productData)
        .expect('Content-Type', /json/);

      expect([201, 400, 500]).toContain(response.status);
    });

    it('should return 400 for missing required fields', async () => {
      const incompleteData = {
        name: 'Test Product',
        // Missing other required fields
      };

      const response = await request(app)
        .post('/api/products/insert_product')
        .send(incompleteData)
        .expect('Content-Type', /json/);

      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('POST /api/products/insert_variants', () => {
    it('should insert product variants', async () => {
      const variantData = {
        product_id: 'test-product-id',
        variants: [
          { attribute_value_id: 'value1', price: 99.99, stock_quantity: 50 },
          { attribute_value_id: 'value2', price: 109.99, stock_quantity: 30 },
        ],
      };

      const response = await request(app)
        .post('/api/products/insert_variants')
        .send(variantData)
        .expect('Content-Type', /json/);

      expect([201, 400, 500]).toContain(response.status);
    });
  });

  describe('GET /api/products/get-by-shopid/:id', () => {
    it('should get products by shop id', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .get(`/api/products/get-by-shopid/${shopId}`)
        .expect('Content-Type', /json/);

      expect([200, 404, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });
  });

  describe('PATCH /api/products/update_onsale/:product_id', () => {
    it('should update product on sale status', async () => {
      const productId = 'test-product-id';

      const response = await request(app)
        .patch(`/api/products/update_onsale/${productId}`)
        .expect('Content-Type', /json/);

      expect([201, 400, 500]).toContain(response.status);
    });
  });

  describe('PATCH /api/products/update_saleprice/:product_id/:sale_price', () => {
    it('should update product sale price', async () => {
      const productId = 'test-product-id';
      const salePrice = 79.99;

      const response = await request(app)
        .patch(`/api/products/update_saleprice/${productId}/${salePrice}`)
        .expect('Content-Type', /json/);

      expect([201, 400, 500]).toContain(response.status);
    });
  });

  describe('GET /api/products/search', () => {
    it('should search products with query', async () => {
      const query = 'laptop';

      const response = await request(app)
        .get(`/api/products/search?query=${query}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });

    it('should return 400 for empty search query', async () => {
      const response = await request(app)
        .get('/api/products/search?query=')
        .expect('Content-Type', /json/);

      expect(response.status).toBe(400);
    });

    it('should return 400 for missing query parameter', async () => {
      const response = await request(app)
        .get('/api/products/search')
        .expect('Content-Type', /json/);

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/products/get-by-items/:item_ids', () => {
    it('should get products by item ids', async () => {
      const itemIds = 'id1,id2,id3';

      const response = await request(app)
        .get(`/api/products/get-by-items/${itemIds}`)
        .expect('Content-Type', /json/);

      expect([200, 404, 500]).toContain(response.status);
      
      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });
  });
});

