import express from 'express';
import { getAll, getById, create, approve, markImplemented } from '../controllers/changeController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getAll);
router.get('/:id', authenticateToken, getById);
router.post('/', authenticateToken, requireRoles(ROLES.RND, ROLES.PRODUCTION, ROLES.QUALITY, ROLES.CHANGE_CONTROL), create);
router.post('/:id/approve', authenticateToken, requireRoles(ROLES.RND, ROLES.QUALITY, ROLES.QUALITY_HEAD, ROLES.MANAGEMENT), approve);
router.post('/:id/mark-implemented', authenticateToken, requireRoles(ROLES.CHANGE_CONTROL, ROLES.QUALITY_HEAD), markImplemented);

export default router;
