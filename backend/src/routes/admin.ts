import { Router } from 'express';
import { body } from 'express-validator';
import {
  getStats,
  getAuditLogs,
  createStaffUser
} from '../controllers/adminController';
import { authMiddleware, roleMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

router.get('/stats', getStats);
router.get('/audit-logs', getAuditLogs);

router.post(
  '/staff',
  validate([
    body('name').notEmpty().trim(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('role').isIn(['doctor', 'nurse', 'admin']),
    body('hospitalId').optional().isMongoId()
  ]),
  createStaffUser
);

export default router;
