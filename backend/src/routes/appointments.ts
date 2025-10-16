import { Router } from 'express';
import { body } from 'express-validator';
import {
  bookAppointment,
  getAppointments,
  updateAppointmentStatus,
  getAppointmentSlots
} from '../controllers/appointmentController';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { auditMiddleware } from '../middleware/audit';

const router = Router();

router.use(authMiddleware);

router.post(
  '/book',
  validate([
    body('doctorId').notEmpty().isMongoId(),
    body('startAt').notEmpty().isISO8601(),
    body('endAt').notEmpty().isISO8601(),
    body('patientId').optional().isMongoId()
  ]),
  auditMiddleware('book_appointment', 'Appointment'),
  bookAppointment
);

router.get('/', getAppointments);

router.get('/slots', getAppointmentSlots);

router.patch(
  '/:id/status',
  validate([
    body('status').isIn(['pending', 'confirmed', 'rejected', 'completed', 'cancelled'])
  ]),
  auditMiddleware('update_appointment', 'Appointment'),
  updateAppointmentStatus
);

export default router;
