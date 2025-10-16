import { Request, Response } from 'express';
import storageService from '../services/storageService';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const getUploadUrl = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fileName, fileType, folder } = req.body;
    
    if (!fileName || !fileType) {
      res.status(400).json({ error: 'fileName and fileType required' });
      return;
    }
    
    const result = await storageService.getUploadUrl(fileName, fileType, folder);
    
    logger.info(`Upload URL generated for: ${fileName}`);
    
    res.json(result);
  } catch (error) {
    logger.error('Get upload URL error:', error);
    res.status(500).json({ error: 'Failed to generate upload URL' });
  }
};

export const getDownloadUrl = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { key } = req.query;
    
    if (!key) {
      res.status(400).json({ error: 'key required' });
      return;
    }
    
    const url = await storageService.getDownloadUrl(key as string);
    
    res.json({ downloadUrl: url });
  } catch (error) {
    logger.error('Get download URL error:', error);
    res.status(500).json({ error: 'Failed to generate download URL' });
  }
};
