import { Router } from 'express';
import { createTask, getTasks, getTask, updateTask, deleteTask } from '../controllers/taskController';
import { protect } from '../middleware/authMiddleware';
import { cache, clearCache } from '../middleware/cacheMiddleware';

const router = Router();

router.use(protect); // All task routes are protected


router.route('/')
  .post(clearCache('/api/v1/tasks'), createTask)
  .get(cache(3600), getTasks);

router.route('/:id')
  .get(cache(3600), getTask)
  .patch(clearCache('/api/v1/tasks'), updateTask)
  .delete(clearCache('/api/v1/tasks'), deleteTask);

export default router;
