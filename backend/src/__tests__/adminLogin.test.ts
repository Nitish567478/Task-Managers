import request from 'supertest';
import app from '../index';
import * as userModel from '../models/userModel';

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

describe('Admin Login Bypass', () => {
  it('should login admin using hardcoded credentials', async () => {
    (userModel.findUserByEmail as jest.Mock).mockResolvedValue({
      id: 'admin-123',
      email: 'admin@primetrade.com',
      password: 'hashed',
      role: 'admin',
      created_at: new Date(),
      updated_at: new Date(),
    });

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@primetrade.com',
      password: 'Admin@123',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('admin');
    expect(res.body.data.token).toBeDefined();
  });
});

