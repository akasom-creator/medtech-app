import { Router } from 'express';
import { body } from 'express-validator';
import {
  searchDoctors,
  getDoctor,
  updateDoctor,
  getDoctorAvailability
} from '../controllers/doctorController';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

// Public search
router.get('/', searchDoctors);
router.get('/:id', getDoctor);
router.get('/:id/availability', getDoctorAvailability);

// Protected routes
router.patch(
  '/:id',
  authMiddleware,
  validate([
    body('specializations').optional().isArray(),
    body('qualifications').optional().isString(),
    body('yearsExperience').optional().isNumeric(),
    body('schedule').optional().isArray(),
    body('consultationDurationMinutes').optional().isNumeric()
  ]),
  updateDoctor
);

export default router;
