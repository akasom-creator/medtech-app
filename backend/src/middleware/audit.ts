import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import AuditLog from '../models/AuditLog';
import { logger } from '../utils/logger';

export const auditMiddleware = (action: string, resourceType: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        return next();
      }
      
      // Log after response is sent
      const originalSend = res.send;
      res.send = function (data: any): Response {
        res.send = originalSend;
        
        // Only log successful requests (2xx status codes)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          AuditLog.create({
            actorId: req.user!.userId,
            action,
            resourceType,
            resourceId: req.params.id || undefined,
            details: {
              method: req.method,
              path: req.path,
              query: req.query,
              body: sanitizeBody(req.body)
            },
            ipAddress: req.ip,
            timestamp: new Date()
          }).catch(err => logger.error('Audit log failed:', err));
        }
        
        return res.send(data);
      };
      
      next();
    } catch (error) {
      logger.error('Audit middleware error:', error);
      next();
    }
  };
};

// Remove sensitive data from audit logs
const sanitizeBody = (body: any): any => {
  if (!body) return undefined;
  
  const sanitized = { ...body };
  const sensitiveFields = ['password', 'passwordHashed', 'token', 'secret'];
  
  sensitiveFields.forEach(field => {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  });
  
  return sanitized;
};
