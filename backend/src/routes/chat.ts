import { Router } from 'express';
import { body } from 'express-validator';
import {
  sendMessage,
  getConversation,
  markAsRead,
  getUnreadCount
} from '../controllers/chatController';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

router.use(authMiddleware);

router.post(
  '/send',
  validate([
    body('toUserId').notEmpty().isMongoId(),
    body('content').notEmpty().trim(),
    body('attachments').optional().isArray()
  ]),
  sendMessage
);

router.get('/conversation', getConversation);

router.patch(
  '/read',
  validate([
    body('messageIds').isArray()
  ]),
  markAsRead
);

router.get('/unread', getUnreadCount);

export default router;
