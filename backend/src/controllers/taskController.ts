import { Response, NextFunction } from 'express';
import { z } from 'zod';
import * as taskModel from '../models/taskModel';
import { AuthRequest } from '../middleware/authMiddleware';
import { AppError } from '../middleware/errorMiddleware';

const taskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(['pending', 'completed']).optional(),
});

export const createTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const validatedData = taskSchema.parse(req.body);
    const task = await taskModel.createTask(
      req.user!.userId,
      validatedData.title,
      validatedData.description || ''
    );

    res.status(201).json({ status: 'success', data: { task } });
  } catch (error) {
    if (error instanceof z.ZodError) return next(new AppError(error.issues[0]?.message || 'Validation error', 400));
    next(error);
  }
};

export const getTasks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    let tasks;
    // Admin behavior hardcoded to admin role (issued only by our admin login bypass + seeded admin)
    if (req.user!.role === 'admin') {
      tasks = await taskModel.findAllTasks();
    } else {
      tasks = await taskModel.findTasksByUserId(req.user!.userId);
    }


    res.status(200).json({ status: 'success', results: tasks.length, data: { tasks } });
  } catch (error) {
    next(error);
  }
};

export const getTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const task = await taskModel.findTaskById(req.params.id as string);

    if (!task) throw new AppError('Task not found', 404);

    if (req.user!.role !== 'admin' && task.user_id !== req.user!.userId) {
      throw new AppError('You do not have permission to access this task', 403);
    }

    res.status(200).json({ status: 'success', data: { task } });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const validatedData = updateTaskSchema.parse(req.body);
    const task = await taskModel.findTaskById(req.params.id as string);

    if (!task) throw new AppError('Task not found', 404);

    if (req.user!.role !== 'admin' && task.user_id !== req.user!.userId) {
      throw new AppError('You do not have permission to update this task', 403);
    }

    const updatedTask = await taskModel.updateTask(req.params.id as string, validatedData);

    res.status(200).json({ status: 'success', data: { task: updatedTask } });
  } catch (error) {
    if (error instanceof z.ZodError) return next(new AppError(error.issues[0]?.message || 'Validation error', 400));
    next(error);
  }
};

export const deleteTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const task = await taskModel.findTaskById(req.params.id as string);

    if (!task) throw new AppError('Task not found', 404);

    if (req.user!.role !== 'admin' && task.user_id !== req.user!.userId) {
      throw new AppError('You do not have permission to delete this task', 403);
    }

    await taskModel.deleteTask(req.params.id as string);

    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};
