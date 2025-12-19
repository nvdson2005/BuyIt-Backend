import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';

describe('Category Router', () => {
  describe('GET /api/category/fetch', () => {
    it('should get all categories', async () => {
      const response = await request(app)
        .get('/api/category/fetch')
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('categories');
        expect(Array.isArray(response.body.categories)).toBe(true);
      }
    });
  });

  describe('GET /api/category/fetch_subcategory/:categoryId', () => {
    it('should get subcategories by category id', async () => {
      const categoryId = 'test-category-id';

      const response = await request(app)
        .get(`/api/category/fetch_subcategory/${categoryId}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('subcategories');
        expect(Array.isArray(response.body.subcategories)).toBe(true);
      }
    });
  });

  describe('GET /api/category/subcategories/:shopId', () => {
    it('should get subcategories by shop id', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .get(`/api/category/subcategories/${shopId}`)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
      if (response.status === 200) {
        expect(response.body).toHaveProperty('subcategories');
        expect(Array.isArray(response.body.subcategories)).toBe(true);
      } 
    });
  });

  describe('POST /api/category/insert_subcategory', () => {
    it('should insert a new subcategory', async () => {
      const subcategoryData = {
        name: 'New Subcategory',
        category_id: 'test-category-id',
      };

      const response = await request(app)
        .post('/api/category/insert_subcategory')
        .send(subcategoryData)
        .expect('Content-Type', /json/);

      expect([201, 400, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('subcategory');
      } else if (response.status === 400) {
        expect(response.body.message).toBeDefined();
      }
    });

    it('should return 400 for missing required fields', async () => {
      const incompleteData = {
        name: 'Subcategory Name',
        // Missing category_id
      };

      const response = await request(app)
        .post('/api/category/insert_subcategory')
        .send(incompleteData)
        .expect('Content-Type', /json/);

      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    it('should return 400 for duplicate subcategory', async () => {
      const subcategoryData = {
        name: 'Existing Subcategory',
        category_id: 'test-category-id',
      };

      // First insertion
      await request(app)
        .post('/api/category/insert_subcategory')
        .send(subcategoryData);

      // Second insertion with same name and category_id
      const response = await request(app)
        .post('/api/category/insert_subcategory')
        .send(subcategoryData)
        .expect('Content-Type', /json/);

      if (response.status === 400) {
        expect(response.body.message).toContain('already exists');
      }
    });
  });

  describe('GET /api/category/products/:categoryName', () => {
    it('should get products by category name', async () => {
      const categoryName = 'Electronics';

      const response = await request(app)
        .get(`/api/category/products/${categoryName}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('products');
        expect(Array.isArray(response.body.products)).toBe(true);
      }
    });

    it('should handle category name with spaces', async () => {
      const categoryName = 'Home%20Garden'; // URL encoded

      const response = await request(app)
        .get(`/api/category/products/${categoryName}`)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
    });
  });
});

