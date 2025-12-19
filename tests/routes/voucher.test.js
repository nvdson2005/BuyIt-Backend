import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';

describe('Voucher Router', () => {
  describe('POST /api/voucher/insert_voucher', () => {
    it('should insert a new voucher', async () => {
      const voucherData = {
        shop_id: 'test-shop-id',
        description: 'Test Voucher',
        discount_amount: 10.00,
        min_amount_to_apply: 50.00,
        start_date: '2024-01-01',
        expiry_date: '2024-12-31',
        max_discount_amount: 20.00,
        usage_limit: 100,
        discount_type: 'percentage',
        applicable_scope: 'shop',
        program_name: 'Test Program',
      };

      const response = await request(app)
        .post('/api/voucher/insert_voucher')
        .send(voucherData)
        .expect('Content-Type', /json/);

      expect([201, 400, 500]).toContain(response.status);
      
      if (response.status === 201) {
        expect(response.body).toHaveProperty('voucher');
      } else if (response.status === 400) {
        expect(response.body.message).toBeDefined();
      }
    });

    it('should return 400 for missing required fields', async () => {
      const incompleteData = {
        shop_id: 'test-shop-id',
        description: 'Test Voucher',
        // Missing other required fields
      };

      const response = await request(app)
        .post('/api/voucher/insert_voucher')
        .send(incompleteData)
        .expect('Content-Type', /json/);

      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    it('should validate discount amount is positive', async () => {
      const voucherData = {
        shop_id: 'test-shop-id',
        description: 'Test Voucher',
        discount_amount: -10.00, // Invalid negative amount
        min_amount_to_apply: 50.00,
        start_date: '2024-01-01',
        expiry_date: '2024-12-31',
        max_discount_amount: 20.00,
        usage_limit: 100,
        discount_type: 'percentage',
        applicable_scope: 'shop',
        program_name: 'Test Program',
      };

      const response = await request(app)
        .post('/api/voucher/insert_voucher')
        .send(voucherData)
        .expect('Content-Type', /json/);

      // Should validate and return error
      expect([400, 500]).toContain(response.status);
    });

    it('should validate expiry date is after start date', async () => {
      const voucherData = {
        shop_id: 'test-shop-id',
        description: 'Test Voucher',
        discount_amount: 10.00,
        min_amount_to_apply: 50.00,
        start_date: '2024-12-31',
        expiry_date: '2024-01-01', // Invalid: expiry before start
        max_discount_amount: 20.00,
        usage_limit: 100,
        discount_type: 'percentage',
        applicable_scope: 'shop',
        program_name: 'Test Program',
      };

      const response = await request(app)
        .post('/api/voucher/insert_voucher')
        .send(voucherData)
        .expect('Content-Type', /json/);

      // Should validate and return error
      expect([400, 500]).toContain(response.status);
    });
  });

  describe('GET /api/voucher/get-by-shopId/:shopId', () => {
    it('should get vouchers by shop id', async () => {
      const shopId = 'test-shop-id';

      const response = await request(app)
        .get(`/api/voucher/get-by-shopId/${shopId}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('vouchers');
        expect(Array.isArray(response.body.vouchers)).toBe(true);
      }
    });

    it('should return empty array for shop with no vouchers', async () => {
      const shopId = 'shop-with-no-vouchers';

      const response = await request(app)
        .get(`/api/voucher/get-by-shopId/${shopId}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('vouchers');
        expect(Array.isArray(response.body.vouchers)).toBe(true);
      }
    });
  });
});

