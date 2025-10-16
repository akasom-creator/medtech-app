import { Router } from 'express';
import { body } from 'express-validator';
import {
  createDriver,
  getAvailableDrivers,
  updateDriverLocation,
  updateDriverAvailability,
  getDriver
} from '../controllers/driverController';
import { authMiddleware, roleMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

router.use(authMiddleware);

router.post(
  '/',
  roleMiddleware(['admin']),
  validate([
    body('name').notEmpty().trim(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('phone').optional().isMobilePhone('any'),
    body('licenseNumber').notEmpty(),
    body('vehiclePlate').notEmpty(),
    body('vehicleType').optional().isString(),
    body('currentLocation.lat').isNumeric(),
    body('currentLocation.lng').isNumeric()
  ]),
  createDriver
);

router.get('/available', getAvailableDrivers);
router.get('/:id', getDriver);

router.patch(
  '/:id/location',
  validate([
    body('lat').isNumeric(),
    body('lng').isNumeric()
  ]),
  updateDriverLocation
);

router.patch(
  '/:id/availability',
  validate([
    body('available').isBoolean()
  ]),
  updateDriverAvailability
);

export default router;
