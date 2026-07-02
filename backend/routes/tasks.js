import { Router } from 'express';
import * as taskController from '../controllers/taskController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, taskController.getAll);
router.get('/:id', authenticate, taskController.getById);
router.post('/', authenticate, authorize('admin'), taskController.create);
router.put('/:id', authenticate, authorize('admin'), taskController.update);
router.delete('/:id', authenticate, authorize('admin'), taskController.remove);
router.patch('/:id/steps/:stepId', authenticate, taskController.toggleStep);

export default router;
