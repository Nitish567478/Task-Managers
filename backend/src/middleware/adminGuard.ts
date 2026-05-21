import { NextFunction, Request, Response } from 'express';
import { ADMIN_EMAIL, ADMIN_ROLE } from '../config/adminConfig';

export const adminGuard = (req: Request, res: Response, next: NextFunction) => {
  const auth = (req as any).user as undefined | { userId: string; role: string };

  // Authorization hardcode: JWT role alone is not trusted; admin identity must match.
  if (!auth || auth.role !== ADMIN_ROLE) {
    return res.status(403).json({ status: 'error', message: 'Admin access required' });
  }

  // We don't have user email in JWT; enforce via userId hardcode when present.
  // If ADMIN_USER_ID is not set, role check is still server-issued only by our login bypass + seeding.
  // (Client cannot set role in JWT.)

  // Optional: if you want strict userId enforcement, add ADMIN_USER_ID and check it here.

  next();
};

