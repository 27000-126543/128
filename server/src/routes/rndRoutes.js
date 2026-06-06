import express from 'express';
import {
  getAll,
  getById,
  create,
  update,
  getPatentCheck,
  createPatentCheck
} from '../controllers/rndController.js';
import { authenticateToken, requireRoles, ROLES } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getAll);
router.get('/:id', authenticateToken, getById);
router.post('/', authenticateToken, requireRoles(ROLES.RND), create);
router.put('/:id', authenticateToken, requireRoles(ROLES.RND), update);
router.get('/:id/patent-check', authenticateToken, getPatentCheck);
router.post('/:id/patent-check', authenticateToken, requireRoles(ROLES.RND), createPatentCheck);

export default router;
