import express from 'express';
import { getAll, getById, create, update, toggleLock } from '../controllers/productionController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, requireRoles(ROLES.PRODUCTION, ROLES.MANAGEMENT, ROLES.QUALITY), getAll);
router.get('/:id', authenticateToken, requireRoles(ROLES.PRODUCTION, ROLES.MANAGEMENT, ROLES.QUALITY), getById);
router.post('/', authenticateToken, requireRoles(ROLES.PRODUCTION, ROLES.MANAGEMENT), create);
router.put('/:id', authenticateToken, requireRoles(ROLES.PRODUCTION, ROLES.MANAGEMENT), update);
router.post('/:id/toggle-lock', authenticateToken, requireRoles(ROLES.PRODUCTION, ROLES.MANAGEMENT, ROLES.QUALITY_HEAD), toggleLock);

export default router;
