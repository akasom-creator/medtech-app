import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { verifyToken } from '../utils/jwt';
import { presenceService } from '../config/redis';
import User from '../models/User';
import Message from '../models/Message';
import { generateConversationId } from '../utils/conversationId';
import { logger } from '../utils/logger';

export const initializeSocket = (httpServer: HTTPServer): SocketIOServer => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true
    }
  });
  
  // Set up Redis adapter for horizontal scaling
  if (process.env.REDIS_URL) {
    const pubClient = createClient({ url: process.env.REDIS_URL });
    const subClient = pubClient.duplicate();
    
    Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
      io.adapter(createAdapter(pubClient, subClient));
      logger.info('✅ Socket.io Redis adapter configured');
    }).catch(err => {
      logger.error('Socket.io Redis adapter failed:', err);
    });
  }
  
  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }
      
      const decoded = verifyToken(token);
      socket.data.user = decoded;
      
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });
  
  io.on('connection', async (socket) => {
    const user = socket.data.user;
    logger.info(`User connected: ${user.email} (${socket.id})`);
    
    // Join user-specific room
    socket.join(`user:${user.userId}`);
    
    // Join role-specific room
    socket.join(`role:${user.role}`);
    
    // Update presence in Redis and DB
    await presenceService.setUserOnline(user.userId, socket.id);
    await User.findByIdAndUpdate(user.userId, {
      onlineStatus: 'online',
      lastSeen: new Date()
    });
    
    // Broadcast presence update
    io.emit('presence:update', {
      userId: user.userId,
      status: 'online',
      timestamp: new Date()
    });
    
    // Handle presence status updates
    socket.on('presence:status', async (data: { status: 'online' | 'offline' | 'busy' }) => {
      await User.findByIdAndUpdate(user.userId, {
        onlineStatus: data.status,
        lastSeen: new Date()
      });
      
      io.emit('presence:update', {
        userId: user.userId,
        status: data.status,
        timestamp: new Date()
      });
    });
    
    // Handle chat messages
    socket.on('chat:message', async (data: {
      toUserId: string;
      content: string;
      attachments?: any[];
    }) => {
      try {
        const conversationId = generateConversationId(user.userId, data.toUserId);
        
        const message = await Message.create({
          conversationId,
          fromUserId: user.userId,
          toUserId: data.toUserId,
          content: data.content,
          attachments: data.attachments,
          read: false,
          timestamp: new Date()
        });
        
        await message.populate('fromUserId toUserId', 'name profilePhotoUrl');
        
        // Send to recipient
        io.to(`user:${data.toUserId}`).emit('chat:message', message);
        
        // Send back to sender (for multi-device sync)
        socket.emit('chat:message', message);
        
        logger.info(`Message sent from ${user.userId} to ${data.toUserId}`);
      } catch (error) {
        logger.error('Socket chat message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });
    
    // Handle typing indicators
    socket.on('chat:typing', (data: { toUserId: string; isTyping: boolean }) => {
      io.to(`user:${data.toUserId}`).emit('chat:typing', {
        fromUserId: user.userId,
        isTyping: data.isTyping
      });
    });
    
    // Handle emergency events
    socket.on('emergency:reported', (emergency: any) => {
      // Broadcast to admins
      io.to('role:admin').emit('emergency:reported', emergency);
      
      // Broadcast to nearby drivers (if location-based filtering is needed)
      io.to('role:driver').emit('emergency:reported', emergency);
      
      logger.info(`Emergency reported: ${emergency._id}`);
    });
    
    socket.on('emergency:update', (data: { emergencyId: string; status: string; details?: any }) => {
      // Broadcast to admins and relevant users
      io.to('role:admin').emit('emergency:update', data);
      
      // Could also emit to specific patient/driver rooms
      logger.info(`Emergency ${data.emergencyId} updated: ${data.status}`);
    });
    
    // Handle driver location updates
    socket.on('driver:location', async (data: { lat: number; lng: number }) => {
      try {
        // Broadcast to admins for real-time tracking
        io.to('role:admin').emit('driver:location', {
          driverId: user.userId,
          lat: data.lat,
          lng: data.lng,
          timestamp: new Date()
        });
      } catch (error) {
        logger.error('Socket driver location error:', error);
      }
    });
    
    // Handle appointment updates
    socket.on('appointment:updated', (appointment: any) => {
      // Notify patient and doctor
      io.to(`user:${appointment.patientId}`).emit('appointment:updated', appointment);
      io.to(`user:${appointment.doctorId}`).emit('appointment:updated', appointment);
    });
    
    // Handle disconnect
    socket.on('disconnect', async () => {
      logger.info(`User disconnected: ${user.email} (${socket.id})`);
      
      // Update presence
      await presenceService.setUserOffline(user.userId);
      await User.findByIdAndUpdate(user.userId, {
        onlineStatus: 'offline',
        lastSeen: new Date()
      });
      
      // Broadcast presence update
      io.emit('presence:update', {
        userId: user.userId,
        status: 'offline',
        timestamp: new Date()
      });
    });
  });
  
  return io;
};
