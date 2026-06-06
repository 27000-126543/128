import express from 'express';
import { getProfile, getAllUsers } from '../controllers/userController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/profile', authenticateToken, getProfile);
router.get('/', authenticateToken, requireRoles(ROLES.MANAGEMENT), getAllUsers);

export default router;
