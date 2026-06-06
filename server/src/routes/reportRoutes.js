import express from 'express';
import { getAll, getById, generate, getStatistics } from '../controllers/reportController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getAll);
router.get('/statistics', authenticateToken, getStatistics);
router.get('/:id', authenticateToken, getById);
router.post('/generate', authenticateToken, requireRoles(ROLES.QUALITY, ROLES.QUALITY_HEAD), generate);

export default router;
