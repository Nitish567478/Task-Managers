import dotenv from 'dotenv';

dotenv.config();

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@primetrade.com';
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';
export const ADMIN_ROLE = 'admin' as const;

// Optional fixed ID; if not provided we still create via DB default uuid.
export const ADMIN_USER_ID = process.env.ADMIN_USER_ID || null;

