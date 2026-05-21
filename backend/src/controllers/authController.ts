import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as userModel from '../models/userModel';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateToken } from '../utils/jwt';
import { AppError } from '../middleware/errorMiddleware';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../config/adminConfig';



const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  // role client se nahi aayega; admin server-side seed/login se hoga.
  // role field accept intentionally removed.
});


const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const existingUser = await userModel.findUserByEmail(validatedData.email);

    if (existingUser) {
      throw new AppError('User already exists', 400);
    }

    const hashedPassword = await hashPassword(validatedData.password);
    const user = await userModel.createUser(validatedData.email, hashedPassword, 'user');


    const token = generateToken({ userId: user.id, role: user.role });

    res.status(201).json({
      status: 'success',
      data: { user, token },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(error.issues[0]?.message || 'Validation error', 400));
    }
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    // Admin login bypass (hardcode)
    // NOTE: Password compare client-side bypass se direct token issue hota hai.
    const adminIsMatch =
      validatedData.email.toLowerCase() === String(ADMIN_EMAIL).toLowerCase() &&
      validatedData.password === String(ADMIN_PASSWORD);


    if (adminIsMatch) {
      // Ensure admin exists and then issue JWT with role=admin.
      // We rely on ensureAdminUser on startup; but in tests/dev it may be called anyway.
      const adminUser = await userModel.findUserByEmail(ADMIN_EMAIL);
      if (!adminUser) {
        throw new AppError('Admin is not initialized', 500);
      }

      const token = generateToken({ userId: adminUser.id, role: 'admin' });
      const { password, ...userWithoutPassword } = adminUser as any;
      return res.status(200).json({
        status: 'success',
        data: { user: { ...userWithoutPassword, role: 'admin' }, token },
      });

    }

    const user = await userModel.findUserByEmail(validatedData.email);

    if (!user || !(await comparePassword(validatedData.password, user.password!))) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = generateToken({ userId: user.id, role: user.role });

    const { password, ...userWithoutPassword } = user;

    res.status(200).json({
      status: 'success',
      data: { user: userWithoutPassword, token },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(error.issues[0]?.message || 'Validation error', 400));
    }
    next(error);
  }
};

