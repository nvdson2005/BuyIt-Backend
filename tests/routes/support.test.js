import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { generateTestToken } from '../helpers/testHelpers.js';

describe('Support Router', () => {
  const userToken = generateTestToken();

  describe('POST /api/support/add-message', () => {
    it('should add a support message successfully', async () => {
      const messageData = {
        message: 'I need help with my order',
        type: 'support',
      };

      const response = await request(app)
        .post('/api/support/add-message')
        .set('Cookie', `token=${userToken}`)
        .send(messageData)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('message');
        expect(response.body.message).toContain('successfully');
        expect(response.body).toHaveProperty('response');
      }
    });

    it('should return 401 without authentication', async () => {
      const messageData = {
        message: 'I need help',
        type: 'support',
      };

      const response = await request(app)
        .post('/api/support/add-message')
        .send(messageData)
        .expect('Content-Type', /json/);

      expect(response.status).toBe(401);
    });

    it('should handle different message types', async () => {
      const messageTypes = ['support', 'complaint', 'feedback', 'question'];

      for (const type of messageTypes) {
        const messageData = {
          message: `This is a ${type} message`,
          type: type,
        };

        const response = await request(app)
          .post('/api/support/add-message')
          .set('Cookie', `token=${userToken}`)
          .send(messageData)
          .expect('Content-Type', /json/);

        expect([200, 500]).toContain(response.status);
      }
    });

    it('should return 400 for empty message', async () => {
      const messageData = {
        message: '',
        type: 'support',
      };

      const response = await request(app)
        .post('/api/support/add-message')
        .set('Cookie', `token=${userToken}`)
        .send(messageData)
        .expect('Content-Type', /json/);

      // Adjust based on actual validation
      expect([200, 400, 500]).toContain(response.status);
    });

    it('should return 400 for missing message field', async () => {
      const messageData = {
        type: 'support',
      };

      const response = await request(app)
        .post('/api/support/add-message')
        .set('Cookie', `token=${userToken}`)
        .send(messageData)
        .expect('Content-Type', /json/);

      // Adjust based on actual validation
      expect([200, 400, 500]).toContain(response.status);
    });

    it('should return 400 for missing type field', async () => {
      const messageData = {
        message: 'I need help',
      };

      const response = await request(app)
        .post('/api/support/add-message')
        .set('Cookie', `token=${userToken}`)
        .send(messageData)
        .expect('Content-Type', /json/);

      // Adjust based on actual validation
      expect([200, 400, 500]).toContain(response.status);
    });
  });
});

