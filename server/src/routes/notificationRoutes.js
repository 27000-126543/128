import express from 'express';
import { getAll, markRead, markAllRead } from '../controllers/notificationController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getAll);
router.put('/:id/mark-read', authenticateToken, markRead);
router.put('/mark-all-read', authenticateToken, markAllRead);

export default router;
