import { Request, Response } from 'express';
import User from '../models/User';
import Appointment from '../models/Appointment';
import Emergency from '../models/Emergency';
import Driver from '../models/Driver';
import AuditLog from '../models/AuditLog';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const getStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Get counts
    const [
      totalPatients,
      totalDoctors,
      totalNurses,
      totalDrivers,
      totalAppointments,
      activeEmergencies,
      availableDrivers
    ] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: 'doctor' }),
      User.countDocuments({ role: 'nurse' }),
      User.countDocuments({ role: 'driver' }),
      Appointment.countDocuments(),
      Emergency.countDocuments({ status: { $nin: ['resolved'] } }),
      Driver.countDocuments({ available: true })
    ]);
    
    // Appointments by day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const appointmentsByDay = await Appointment.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Emergencies by status
    const emergenciesByStatus = await Emergency.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Recent emergencies
    const recentEmergencies = await Emergency.find()
      .populate('patientId', 'name email')
      .populate('assignedDriverId', 'name')
      .sort({ timestamp: -1 })
      .limit(10);
    
    res.json({
      stats: {
        totalPatients,
        totalDoctors,
        totalNurses,
        totalDrivers,
        totalAppointments,
        activeEmergencies,
        availableDrivers
      },
      charts: {
        appointmentsByDay,
        emergenciesByStatus
      },
      recentEmergencies
    });
  } catch (error) {
    logger.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

export const getAuditLogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { 
      actorId, 
      resourceType, 
      resourceId, 
      page = '1', 
      limit = '50' 
    } = req.query;
    
    const query: any = {};
    if (actorId) query.actorId = actorId;
    if (resourceType) query.resourceType = resourceType;
    if (resourceId) query.resourceId = resourceId;
    
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;
    
    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate('actorId', 'name email role')
        .skip(skip)
        .limit(limitNum)
        .sort({ timestamp: -1 }),
      AuditLog.countDocuments(query)
    ]);
    
    res.json({
      logs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    logger.error('Get audit logs error:', error);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
};

export const createStaffUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone, role, hospitalId } = req.body;
    
    if (!['doctor', 'nurse', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Invalid role for staff' });
      return;
    }
    
    // Check if user exists
    const existing = await User.findOne({ email });
    if (existing) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }
    
    const bcrypt = await import('bcrypt');
    const passwordHashed = await bcrypt.hash(password, 10);
    
    const user = await User.create({
      name,
      email,
      phone,
      passwordHashed,
      role,
      hospitalId
    });
    
    logger.info(`Staff user created: ${user.email} (${role})`);
    
    res.status(201).json({
      message: 'Staff user created',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        hospitalId: user.hospitalId
      }
    });
  } catch (error) {
    logger.error('Create staff user error:', error);
    res.status(500).json({ error: 'Failed to create staff user' });
  }
};
