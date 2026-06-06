import express from 'express';
import { getAll, getById, create, addAdverseEvent, generateStageReport } from '../controllers/clinicalController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, requireRoles(ROLES.CLINICAL, ROLES.MANAGEMENT, ROLES.RND, ROLES.QUALITY), getAll);
router.get('/:id', authenticateToken, requireRoles(ROLES.CLINICAL, ROLES.MANAGEMENT, ROLES.RND, ROLES.QUALITY), getById);
router.post('/', authenticateToken, requireRoles(ROLES.CLINICAL, ROLES.MANAGEMENT), create);
router.post('/:id/adverse-event', authenticateToken, requireRoles(ROLES.CLINICAL, ROLES.MANAGEMENT, ROLES.QUALITY), addAdverseEvent);
router.post('/:id/stage-report', authenticateToken, requireRoles(ROLES.CLINICAL, ROLES.MANAGEMENT), generateStageReport);

export default router;
