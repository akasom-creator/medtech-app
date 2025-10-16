import { Router } from 'express';
import { body } from 'express-validator';
import { getUploadUrl, getDownloadUrl } from '../controllers/fileController';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

router.use(authMiddleware);

router.post(
  '/signed-url',
  validate([
    body('fileName').notEmpty(),
    body('fileType').notEmpty(),
    body('folder').optional().isString()
  ]),
  getUploadUrl
);

router.get('/download-url', getDownloadUrl);

export default router;
