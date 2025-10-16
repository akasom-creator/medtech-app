import { Request, Response } from 'express';
import Message from '../models/Message';
import { generateConversationId } from '../utils/conversationId';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { toUserId, content, attachments } = req.body;
    
    const conversationId = generateConversationId(
      req.user!.userId,
      toUserId
    );
    
    const message = await Message.create({
      conversationId,
      fromUserId: req.user!.userId,
      toUserId,
      content,
      attachments,
      read: false,
      timestamp: new Date()
    });
    
    await message.populate('fromUserId toUserId', 'name profilePhotoUrl');
    
    logger.info(`Message sent: ${message._id}`);
    
    res.status(201).json({ message });
  } catch (error) {
    logger.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

export const getConversation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userA, userB, limit = '50', cursor } = req.query;
    
    // If not admin, verify user is part of conversation
    if (req.user?.role !== 'admin') {
      if (req.user?.userId !== userA && req.user?.userId !== userB) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
    }
    
    if (!userA || !userB) {
      res.status(400).json({ error: 'userA and userB required' });
      return;
    }
    
    const conversationId = generateConversationId(
      userA as string,
      userB as string
    );
    
    const query: any = { conversationId };
    
    // Pagination using cursor (timestamp)
    if (cursor) {
      query.timestamp = { $lt: new Date(cursor as string) };
    }
    
    const messages = await Message.find(query)
      .populate('fromUserId toUserId', 'name profilePhotoUrl')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit as string));
    
    res.json({ messages: messages.reverse() });
  } catch (error) {
    logger.error('Get conversation error:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
};

export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { messageIds } = req.body;
    
    await Message.updateMany(
      {
        _id: { $in: messageIds },
        toUserId: req.user!.userId
      },
      { read: true }
    );
    
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    logger.error('Mark as read error:', error);
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
};

export const getUnreadCount = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const count = await Message.countDocuments({
      toUserId: req.user!.userId,
      read: false
    });
    
    res.json({ unreadCount: count });
  } catch (error) {
    logger.error('Get unread count error:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
};
