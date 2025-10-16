import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../src/server';
import User from '../src/models/User';

describe('Auth API', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medtech-test');
  });
  
  afterAll(async () => {
    await mongoose.connection.close();
  });
  
  beforeEach(async () => {
    await User.deleteMany({});
  });
  
  describe('POST /api/auth/register', () => {
    it('should register a new patient', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Patient',
          email: 'test@example.com',
          password: 'password123',
          phone: '+1234567890'
        });
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.role).toBe('patient');
    });
    
    it('should reject duplicate email', async () => {
      await User.create({
        name: 'Existing User',
        email: 'test@example.com',
        passwordHashed: 'hash',
        role: 'patient'
      });
      
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Patient',
          email: 'test@example.com',
          password: 'password123'
        });
      
      expect(response.status).toBe(400);
    });
  });
  
  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      // First register
      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Patient',
          email: 'test@example.com',
          password: 'password123'
        });
      
      // Then login
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
    });
    
    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'wrongpassword'
        });
      
      expect(response.status).toBe(401);
    });
  });
});
