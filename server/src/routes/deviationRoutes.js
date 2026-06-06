import express from 'express';
import { getAll, getById, create, update, close } from '../controllers/deviationController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getAll);
router.get('/:id', authenticateToken, getById);
router.post('/', authenticateToken, requireRoles(ROLES.QUALITY, ROLES.QUALITY_HEAD, ROLES.PRODUCTION), create);
router.put('/:id', authenticateToken, requireRoles(ROLES.QUALITY, ROLES.QUALITY_HEAD), update);
router.post('/:id/close', authenticateToken, requireRoles(ROLES.QUALITY_HEAD), close);

export default router;
