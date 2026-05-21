import { query } from '../config/database';

export interface User {
  id: string;
  email: string;
  password?: string;
  role: string;
  created_at: Date;
  updated_at: Date;
}

export const createUser = async (email: string, passwordHash: string, role: string = 'user'): Promise<User> => {
  const res = await query(
    'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role, created_at, updated_at',
    [email, passwordHash, role]
  );
  return res.rows[0];
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const res = await query('SELECT id, email, role, created_at, updated_at, password FROM users WHERE email = $1', [email]);
  return res.rows.length ? res.rows[0] : null;
};

export const findUserById = async (id: string): Promise<User | null> => {
  const res = await query('SELECT id, email, role, created_at, updated_at FROM users WHERE id = $1', [id]);
  return res.rows.length ? res.rows[0] : null;
};

export const upsertAdminUser = async (params: {
  email: string;
  passwordHash: string;
  role: string;
  userId: string | null;
}): Promise<User> => {
  const { email, passwordHash, role, userId } = params;

  if (userId) {
    // idempotent upsert if ADMIN_USER_ID is provided
    const res = await query(
      `INSERT INTO users (id, email, password, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email)
       DO UPDATE SET password = EXCLUDED.password, role = EXCLUDED.role
       RETURNING id, email, role, created_at, updated_at`,
      [userId, email, passwordHash, role]
    );
    return res.rows[0];
  }

  const res = await query(
    `INSERT INTO users (email, password, role)
     VALUES ($1, $2, $3)
     ON CONFLICT (email)
     DO UPDATE SET password = EXCLUDED.password, role = EXCLUDED.role
     RETURNING id, email, role, created_at, updated_at`,
    [email, passwordHash, role]
  );

  return res.rows[0];
};

