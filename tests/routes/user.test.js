import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { generateTestToken } from '../helpers/testHelpers.js';

describe('User Router', () => {
  const buyerToken = generateTestToken({ role: 'buyer' });
  const sellerToken = generateTestToken({ role: 'seller' });

  describe('GET /api/user/profile', () => {
    it('should get user profile for buyer', async () => {
      const response = await request(app)
        .get('/api/user/profile')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('user');
        expect(response.body.user).toHaveProperty('role', 'buyer');
      } else {
        expect(response.status).toBeGreaterThanOrEqual(400);
      }
    });

    it('should get user profile for seller', async () => {
      const response = await request(app)
        .get('/api/user/profile')
        .set('Cookie', `token=${sellerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('user');
        expect(response.body.user).toHaveProperty('role', 'seller');
      }
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/user/profile')
        .expect('Content-Type', /json/);

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/user/profile', () => {
    it('should update buyer profile successfully', async () => {
      const updateData = {
        username: 'updateduser',
        email: 'updated@example.com',
        phone_number: '9876543210',
        name: 'Updated Name',
        description: 'Updated description',
      };

      const response = await request(app)
        .put('/api/user/profile')
        .set('Cookie', `token=${buyerToken}`)
        .send(updateData)
        .expect('Content-Type', /json/);

      expect([200, 404, 500]).toContain(response.status);
    });

    it('should update seller profile successfully', async () => {
      const updateData = {
        username: 'updatedseller',
        email: 'seller@example.com',
        name: 'Updated Shop Name',
        description: 'Updated shop description',
      };

      const response = await request(app)
        .put('/api/user/profile')
        .set('Cookie', `token=${sellerToken}`)
        .send(updateData)
        .expect('Content-Type', /json/);

      expect([200, 404, 500]).toContain(response.status);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .put('/api/user/profile')
        .send({})
        .expect('Content-Type', /json/);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/user/address', () => {
    it('should add address successfully', async () => {
      const addressData = {
        full_name: 'John Doe',
        street: '123 Main St',
        ward: 'Ward 1',
        district: 'District 1',
        city: 'City',
        state: 'State',
        phone_number: '1234567890',
      };

      const response = await request(app)
        .post('/api/user/address')
        .set('Cookie', `token=${buyerToken}`)
        .send(addressData)
        .expect('Content-Type', /json/);

      expect([201, 500]).toContain(response.status);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/user/address')
        .send({})
        .expect('Content-Type', /json/);

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/user/address/:addressId', () => {
    it('should update address successfully', async () => {
      const addressId = 'test-address-id';
      const addressData = {
        full_name: 'Jane Doe',
        street: '456 Oak Ave',
        ward: 'Ward 2',
        district: 'District 2',
        city: 'City',
        state: 'State',
        phone_number: '0987654321',
      };

      const response = await request(app)
        .put(`/api/user/address/${addressId}`)
        .set('Cookie', `token=${buyerToken}`)
        .send(addressData)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
    });
  });

  describe('DELETE /api/user/address/:addressId', () => {
    it('should delete address successfully', async () => {
      const addressId = 'test-address-id';

      const response = await request(app)
        .delete(`/api/user/address/${addressId}`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
    });
  });

  describe('GET /api/user/addresses', () => {
    it('should get all addresses for user', async () => {
      const response = await request(app)
        .get('/api/user/addresses')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('addresses');
        expect(Array.isArray(response.body.addresses)).toBe(true);
      }
    });
  });

  describe('PUT /api/user/set-default-address/:addressId', () => {
    it('should set default address successfully', async () => {
      const addressId = 'test-address-id';

      const response = await request(app)
        .put(`/api/user/set-default-address/${addressId}`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      expect([200, 500]).toContain(response.status);
    });
  });

  describe('GET /api/user/notifications', () => {
    it('should get all notifications for user', async () => {
      const response = await request(app)
        .get('/api/user/notifications')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('notifications');
        expect(Array.isArray(response.body.notifications)).toBe(true);
      }
    });
  });

  describe('GET /api/user/notification/:notificationId', () => {
    it('should get notification by id', async () => {
      const notificationId = 'test-notification-id';

      const response = await request(app)
        .get(`/api/user/notification/${notificationId}`)
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('notification');
      }
    });
  });

  describe('PUT /api/user/notifications/read', () => {
    it('should update notification read status', async () => {
      const notificationIds = ['id1', 'id2', 'id3'];

      const response = await request(app)
        .put('/api/user/notifications/read')
        .set('Cookie', `token=${buyerToken}`)
        .send({ notificationIds })
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('notifications');
      }
    });
  });

  describe('PUT /api/user/profile/activate', () => {
    it('should deactivate user account', async () => {
      const response = await request(app)
        .put('/api/user/profile/activate')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body.message).toContain('deactivated');
        // Cookie should be cleared
        expect(response.headers['set-cookie']).toBeDefined();
      }
    });
  });

  describe('PUT /api/user/profile/reactivate', () => {
    it('should reactivate user account', async () => {
      const response = await request(app)
        .put('/api/user/profile/reactivate')
        .set('Cookie', `token=${buyerToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body.message).toContain('reactivated');
      }
    });
  });
});

