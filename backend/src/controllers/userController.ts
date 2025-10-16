import { Request, Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const getUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    // Check authorization
    if (req.user?.role !== 'admin' && req.user?.userId !== id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    
    const user = await User.findById(id).select('-passwordHashed');
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    
    res.json({ user });
  } catch (error) {
    logger.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    // Check authorization
    if (req.user?.role !== 'admin' && req.user?.userId !== id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    
    const { name, phone, profilePhotoUrl, metadata } = req.body;
    
    const user = await User.findByIdAndUpdate(
      id,
      { name, phone, profilePhotoUrl, metadata },
      { new: true, runValidators: true }
    ).select('-passwordHashed');
    
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    
    logger.info(`User updated: ${id}`);
    
    res.json({ message: 'User updated', user });
  } catch (error) {
    logger.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
};

export const listUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { role, page = '1', limit = '20' } = req.query;
    
    const query: any = {};
    if (role) {
      query.role = role;
    }
    
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;
    
    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHashed')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 }),
      User.countDocuments(query)
    ]);
    
    res.json({
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    logger.error('List users error:', error);
    res.status(500).json({ error: 'Failed to list users' });
  }
};

export const updateOnlineStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    
    if (!['online', 'offline', 'busy'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }
    
    const user = await User.findByIdAndUpdate(
      req.user!.userId,
      { onlineStatus: status, lastSeen: new Date() },
      { new: true }
    ).select('-passwordHashed');
    
    logger.info(`User ${req.user!.userId} status: ${status}`);
    
    res.json({ message: 'Status updated', user });
  } catch (error) {
    logger.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
};
