import request from 'supertest';
import app from '../index';
import * as taskModel from '../models/taskModel';
import { generateToken } from '../utils/jwt';

// Mock the database and redis
jest.mock('../config/database', () => ({
  query: jest.fn(),
}));

jest.mock('../models/taskModel');
jest.mock('../config/redis', () => ({
  get: jest.fn().mockResolvedValue(null),
  setex: jest.fn().mockResolvedValue('OK'),
  keys: jest.fn().mockResolvedValue([]),
  del: jest.fn().mockResolvedValue(0),
  on: jest.fn(),
}));

describe('Tasks API', () => {
  const userId = 'user-123';
  const adminId = 'admin-123';
  const userToken = generateToken({ userId, role: 'user' });
  const adminToken = generateToken({ userId: adminId, role: 'admin' });

  const mockTask = {
    id: 'task-123',
    user_id: userId,
    title: 'Test Task',
    description: 'Test Description',
    status: 'pending',
    created_at: new Date(),
    updated_at: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/tasks', () => {
    it('should fetch user tasks for regular user', async () => {
      (taskModel.findTasksByUserId as jest.Mock).mockResolvedValue([mockTask]);

      const res = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.tasks).toHaveLength(1);
    });

    it('should fetch all tasks for admin', async () => {
      (taskModel.findAllTasks as jest.Mock).mockResolvedValue([mockTask, { ...mockTask, id: 'task-456' }]);

      const res = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.tasks).toHaveLength(2);
    });

    it('should return 401 if not logged in', async () => {
      const res = await request(app).get('/api/v1/tasks');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/v1/tasks', () => {
    it('should create a new task', async () => {
      (taskModel.createTask as jest.Mock).mockResolvedValue(mockTask);

      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Test Task',
          description: 'Test Description',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.task.title).toBe('Test Task');
    });

    it('should return 400 for missing title', async () => {
      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          description: 'New Description',
        });

      expect(res.status).toBe(400);
    });
  });
});
