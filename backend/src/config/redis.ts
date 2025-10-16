import { createClient } from 'redis';
import { logger } from '../utils/logger';

export const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => logger.error('Redis Client Error', err));
redisClient.on('connect', () => logger.info('✅ Redis connected'));

export const connectRedis = async (): Promise<void> => {
  try {
    await redisClient.connect();
  } catch (error) {
    logger.error('❌ Redis connection failed:', error);
    // Don't exit - Redis is optional for degraded operation
  }
};

// Presence management utilities
export const presenceService = {
  async setUserOnline(userId: string, socketId: string): Promise<void> {
    await redisClient.hSet(`presence:${userId}`, {
      socketId,
      status: 'online',
      lastSeen: Date.now().toString()
    });
    await redisClient.sAdd('online:users', userId);
  },

  async setUserOffline(userId: string): Promise<void> {
    await redisClient.del(`presence:${userId}`);
    await redisClient.sRem('online:users', userId);
  },

  async getUserPresence(userId: string): Promise<any> {
    return await redisClient.hGetAll(`presence:${userId}`);
  },

  async getOnlineUsers(): Promise<string[]> {
    return await redisClient.sMembers('online:users');
  },

  async cacheSet(key: string, value: any, expirySeconds = 300): Promise<void> {
    await redisClient.setEx(key, expirySeconds, JSON.stringify(value));
  },

  async cacheGet(key: string): Promise<any> {
    const value = await redisClient.get(key);
    return value ? JSON.parse(value) : null;
  },

  async cacheDel(key: string): Promise<void> {
    await redisClient.del(key);
  }
};
