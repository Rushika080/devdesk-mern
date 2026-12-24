import { Router } from 'express';
import * as tasks from '../controllers/tasks.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { taskSchema, taskUpdateSchema, taskQuerySchema } from '../validators/work.js';

const router = Router();
router.use(requireAuth);
router.get('/', validate(taskQuerySchema, 'query'), tasks.listTasks);
router.post('/', validate(taskSchema), tasks.createTask);
router.get('/:id', tasks.getTask);
router.patch('/:id', validate(taskUpdateSchema), tasks.updateTask);
router.delete('/:id', tasks.deleteTask);

export default router;
