import { Router } from 'express';
import { body } from 'express-validator';
import {
  reportEmergency,
  getEmergencies,
  getEmergency,
  assignDriver,
  updateEmergencyStatus
} from '../controllers/emergencyController';
import { authMiddleware, roleMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { emergencyLimiter } from '../middleware/rateLimiter';
import { auditMiddleware } from '../middleware/audit';

const router = Router();

router.use(authMiddleware);

router.post(
  '/report',
  emergencyLimiter,
  validate([
    body('patientId').optional().isMongoId(),
    body('location.lat').isNumeric(),
    body('location.lng').isNumeric(),
    body('location.address').optional().isString(),
    body('severity').isIn(['low', 'medium', 'high']),
    body('notes').optional().isString()
  ]),
  auditMiddleware('report_emergency', 'Emergency'),
  reportEmergency
);

router.get('/', getEmergencies);
router.get('/:id', getEmergency);

router.patch(
  '/:id/assign',
  roleMiddleware(['admin']),
  validate([
    body('driverId').notEmpty().isMongoId()
  ]),
  auditMiddleware('assign_driver', 'Emergency'),
  assignDriver
);

router.patch(
  '/:id/status',
  validate([
    body('status').isIn(['reported', 'assigned', 'en_route', 'arrived', 'resolved'])
  ]),
  auditMiddleware('update_emergency_status', 'Emergency'),
  updateEmergencyStatus
);

export default router;
