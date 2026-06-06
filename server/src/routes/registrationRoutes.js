import express from 'express';
import { getAll, getById, create, update, checkCompleteness } from '../controllers/registrationController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, requireRoles(ROLES.REGISTRATION, ROLES.MANAGEMENT, ROLES.RND), getAll);
router.get('/:id', authenticateToken, requireRoles(ROLES.REGISTRATION, ROLES.MANAGEMENT, ROLES.RND), getById);
router.post('/', authenticateToken, requireRoles(ROLES.REGISTRATION, ROLES.MANAGEMENT), create);
router.put('/:id', authenticateToken, requireRoles(ROLES.REGISTRATION, ROLES.MANAGEMENT), update);
router.post('/:id/check-completeness', authenticateToken, requireRoles(ROLES.REGISTRATION, ROLES.MANAGEMENT), checkCompleteness);

export default router;
