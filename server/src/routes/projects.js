import { Router } from 'express';
import * as projects from '../controllers/projects.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { projectSchema, projectUpdateSchema } from '../validators/work.js';

const router = Router();
router.use(requireAuth);
router.get('/', projects.listProjects);
router.post('/', validate(projectSchema), projects.createProject);
router.get('/:id', projects.getProject);
router.patch('/:id', validate(projectUpdateSchema), projects.updateProject);
router.delete('/:id', projects.deleteProject);

export default router;
