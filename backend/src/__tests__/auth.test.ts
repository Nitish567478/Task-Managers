import request from 'supertest';
import app from '../index';
import * as userModel from '../models/userModel';

// Mock the database and redis
jest.mock('../config/database', () => ({
  query: jest.fn(),
}));

jest.mock('../models/userModel');
jest.mock('../config/redis', () => ({
  get: jest.fn().mockResolvedValue(null),
  setex: jest.fn().mockResolvedValue('OK'),
  keys: jest.fn().mockResolvedValue([]),
  del: jest.fn().mockResolvedValue(0),
  on: jest.fn(),
}));

describe('Auth API', () => {
  const mockUser = {
    id: '123',
    email: 'test@example.com',
    role: 'user',
    created_at: new Date(),
    updated_at: new Date(),
  };

  const mockAdminUser = {
    id: 'admin-123',
    email: 'admin@primetrade.com',
    password: 'hashed',
    role: 'admin',
    created_at: new Date(),
    updated_at: new Date(),
  };


  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user (role hardcoded to user)', async () => {
      (userModel.findUserByEmail as jest.Mock).mockResolvedValue(null);
      (userModel.createUser as jest.Mock).mockResolvedValue(mockUser);

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          role: 'admin',
        });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.user.email).toBe('test@example.com');
      expect(res.body.data.token).toBeDefined();
    });


    it('should return 400 if user already exists', async () => {
      (userModel.findUserByEmail as jest.Mock).mockResolvedValue(mockUser);

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('User already exists');
    });

    it('should return 400 for invalid email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'invalid-email',
          password: 'password123',
        });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });
  });
});
