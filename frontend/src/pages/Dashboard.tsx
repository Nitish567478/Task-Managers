import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Trash2, Edit2, Plus, CheckCircle, Circle } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed';
}

const Dashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data.data.tasks);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch tasks');
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await api.patch(`/tasks/${editingId}`, { title, description });
        setSuccess('Task updated successfully');
        setEditingId(null);
      } else {
        await api.post('/tasks', { title, description });
        setSuccess('Task added successfully');
      }
      setTitle('');
      setDescription('');
      fetchTasks();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/tasks/${id}`);
      setSuccess('Task deleted successfully');
      fetchTasks();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete task');
    }
  };

  const toggleStatus = async (task: Task) => {
    setError('');
    setSuccess('');
    try {
      await api.patch(`/tasks/${task.id}`, {
        status: task.status === 'pending' ? 'completed' : 'pending'
      });
      fetchTasks();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update task status');
    }
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="dashboard-container">
      <h1>My Tasks</h1>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form className="task-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Task' : 'Add New Task'}</h3>
        <input
          type="text"
          placeholder="Task Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {editingId ? <Edit2 size={18} /> : <Plus size={18} />}
          {editingId ? 'Update Task' : 'Add Task'}
        </button>
        {editingId && (
          <button type="button" className="btn-cancel" onClick={() => { setEditingId(null); setTitle(''); setDescription(''); }}>
            Cancel
          </button>
        )}
      </form>

      <div className="task-list">
        {tasks.map((task) => (
          <div key={task.id} className={`task-item ${task.status}`}>
            <div className="task-content">
              <button onClick={() => toggleStatus(task)} className="btn-toggle">
                {task.status === 'completed' ? <CheckCircle className="completed" /> : <Circle />}
              </button>
              <div className="task-text">
                <h4>{task.title}</h4>
                <p>{task.description}</p>
              </div>
            </div>
            <div className="task-actions">
              <button onClick={() => startEdit(task)} className="btn-edit">
                <Edit2 size={18} />
              </button>
              <button onClick={() => handleDelete(task.id)} className="btn-delete">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
