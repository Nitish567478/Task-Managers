import { query } from '../config/database';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export const createTask = async (userId: string, title: string, description: string): Promise<Task> => {
  const res = await query(
    'INSERT INTO tasks (user_id, title, description) VALUES ($1, $2, $3) RETURNING *',
    [userId, title, description]
  );
  return res.rows[0];
};

export const findTasksByUserId = async (userId: string): Promise<Task[]> => {
  const res = await query('SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
  return res.rows;
};

export const findAllTasks = async (): Promise<Task[]> => {
  const res = await query('SELECT * FROM tasks ORDER BY created_at DESC');
  return res.rows;
};

export const findTaskById = async (id: string): Promise<Task | null> => {
  const res = await query('SELECT * FROM tasks WHERE id = $1', [id]);
  return res.rows.length ? res.rows[0] : null;
};

export const updateTask = async (id: string, updates: Partial<Task>): Promise<Task | null> => {
  const fields = Object.keys(updates);
  if (fields.length === 0) return null;

  const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
  const values = Object.values(updates);

  const res = await query(
    `UPDATE tasks SET ${setClause} WHERE id = $1 RETURNING *`,
    [id, ...values]
  );
  return res.rows[0];
};

export const deleteTask = async (id: string): Promise<boolean> => {
  const res = await query('DELETE FROM tasks WHERE id = $1', [id]);
  return (res.rowCount ?? 0) > 0;
};
