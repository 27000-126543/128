import express from 'express';
import { getAll, getById, create, approve } from '../controllers/releaseController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getAll);
router.get('/:id', authenticateToken, getById);
router.post('/', authenticateToken, requireRoles(ROLES.PRODUCTION, ROLES.QUALITY), create);
router.post('/:id/approve', authenticateToken, requireRoles(ROLES.QUALITY_HEAD), approve);

export default router;
