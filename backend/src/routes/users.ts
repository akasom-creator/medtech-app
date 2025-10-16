import { Router } from 'express';
import { body } from 'express-validator';
import { 
  getUser, 
  updateUser, 
  listUsers,
  updateOnlineStatus 
} from '../controllers/userController';
import { authMiddleware, roleMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { auditMiddleware } from '../middleware/audit';

const router = Router();

router.use(authMiddleware);

router.get('/', roleMiddleware(['admin']), listUsers);

router.get('/:id', auditMiddleware('view_user', 'User'), getUser);

router.put(
  '/:id',
  validate([
    body('name').optional().trim(),
    body('phone').optional().isMobilePhone('any'),
    body('profilePhotoUrl').optional().isURL()
  ]),
  auditMiddleware('update_user', 'User'),
  updateUser
);

router.patch(
  '/status',
  validate([
    body('status').isIn(['online', 'offline', 'busy'])
  ]),
  updateOnlineStatus
);

export default router;
