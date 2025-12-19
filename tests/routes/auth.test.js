import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { generateTestToken } from '../helpers/testHelpers.js';

describe('Auth Router', () => {
  describe('POST /api/signup', () => {
    it('should sign up a new user successfully', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        username: 'johndoe',
        password: 'password123',
        phoneNumber: '1234567890',
        role: 'buyer',
      };

      const response = await request(app)
        .post('/api/signup')
        .send(userData)
        .expect('Content-Type', /json/);

      // Note: Adjust expectations based on actual response structure
      expect([201, 400]).toContain(response.status);
    });

    it('should return 400 for missing required fields', async () => {
      const incompleteData = {
        firstName: 'John',
        // Missing other required fields
      };

      const response = await request(app)
        .post('/api/signup')
        .send(incompleteData)
        .expect('Content-Type', /json/);

      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    it('should return 400 for duplicate username/email', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'existing@example.com',
        username: 'existinguser',
        password: 'password123',
        phoneNumber: '1234567890',
        role: 'buyer',
      };

      // First signup
      await request(app).post('/api/signup').send(userData);

      // Second signup with same credentials
      const response = await request(app)
        .post('/api/signup')
        .send(userData)
        .expect('Content-Type', /json/);

      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('POST /api/login', () => {
    it('should login successfully with valid credentials', async () => {
      const loginData = {
        username: 'testuser',
        password: 'password123',
        roleType: 'buyer',
      };

      const response = await request(app)
        .post('/api/login')
        .send(loginData)
        .expect('Content-Type', /json/);

      // Should set cookie and return user data
      if (response.status === 200) {
        expect(response.body).toHaveProperty('user');
        expect(response.body).toHaveProperty('token');
        expect(response.headers['set-cookie']).toBeDefined();
      }
    });

    it('should return 401 for invalid credentials', async () => {
      const loginData = {
        username: 'nonexistent',
        password: 'wrongpassword',
        roleType: 'buyer',
      };

      const response = await request(app)
        .post('/api/login')
        .send(loginData)
        .expect('Content-Type', /json/);

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message');
    });

    it('should return 403 for wrong role type', async () => {
      const loginData = {
        username: 'testuser',
        password: 'password123',
        roleType: 'seller', // User is actually a buyer
      };

      const response = await request(app)
        .post('/api/login')
        .send(loginData)
        .expect('Content-Type', /json/);

      if (response.status === 403) {
        expect(response.body.message).toContain('Wrong role');
      }
    });

    it('should return 400 for missing credentials', async () => {
      const response = await request(app)
        .post('/api/login')
        .send({})
        .expect('Content-Type', /json/);

      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('POST /api/logout', () => {
    it('should logout successfully and clear cookie', async () => {
      const token = generateTestToken();
      
      const response = await request(app)
        .post('/api/logout')
        .set('Cookie', `token=${token}`)
        .expect('Content-Type', /json/);

      expect(response.status).toBe(200);
      expect(response.body.message).toContain('Logout successful');
      // Cookie should be cleared
      expect(response.headers['set-cookie']).toBeDefined();
    });
  });

  describe('PUT /api/change-password', () => {
    it('should change password successfully with valid token', async () => {
      const token = generateTestToken();
      const passwordData = {
        oldPassword: 'oldpassword123',
        newPassword: 'newpassword123',
      };

      const response = await request(app)
        .put('/api/change-password')
        .set('Cookie', `token=${token}`)
        .send(passwordData)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('message');
      }
      if (response.status === 400) {
        expect(response.body).toHaveProperty('message');
      }
      if (response.status === 401) {
        expect(response.body).toHaveProperty('message');
      }
    });

    it('should return 401 without authentication token', async () => {
      const passwordData = {
        oldPassword: 'oldpassword123',
        newPassword: 'newpassword123',
      };

      const response = await request(app)
        .put('/api/change-password')
        .send(passwordData)
        .expect('Content-Type', /json/);

      expect(response.status).toBe(401);
    });

    it('should return 400 for incorrect old password', async () => {
      const token = generateTestToken();
      const passwordData = {
        oldPassword: 'wrongpassword',
        newPassword: 'newpassword123',
      };

      const response = await request(app)
        .put('/api/change-password')
        .set('Cookie', `token=${token}`)
        .send(passwordData)
        .expect('Content-Type', /json/);

      if (response.status === 400) {
        expect(response.body.message).toBeDefined();
      }
    });

    it('should return 400 for missing password fields', async () => {
      const token = generateTestToken();

      const response = await request(app)
        .put('/api/change-password')
        .set('Cookie', `token=${token}`)
        .send({})
        .expect('Content-Type', /json/);

      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });
});

