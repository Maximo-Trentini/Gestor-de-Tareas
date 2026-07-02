import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, authorize('admin'), userController.getAll);
router.post('/', authenticate, authorize('admin'), userController.create);
router.delete('/:id', authenticate, authorize('admin'), userController.remove);
router.patch('/:id/role', authenticate, authorize('admin'), userController.updateRole);

export default router;
