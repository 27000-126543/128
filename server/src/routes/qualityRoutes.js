import express from 'express';
import { getAll, getById, create, update, triggerDeviation } from '../controllers/qualityController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, requireRoles(ROLES.QUALITY, ROLES.QUALITY_HEAD, ROLES.MANAGEMENT, ROLES.PRODUCTION), getAll);
router.get('/:id', authenticateToken, requireRoles(ROLES.QUALITY, ROLES.QUALITY_HEAD, ROLES.MANAGEMENT, ROLES.PRODUCTION), getById);
router.post('/', authenticateToken, requireRoles(ROLES.QUALITY, ROLES.QUALITY_HEAD), create);
router.put('/:id', authenticateToken, requireRoles(ROLES.QUALITY, ROLES.QUALITY_HEAD), update);
router.post('/:id/trigger-deviation', authenticateToken, requireRoles(ROLES.QUALITY, ROLES.QUALITY_HEAD), triggerDeviation);

export default router;
