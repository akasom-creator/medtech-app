import { Request, Response } from 'express';
import Emergency from '../models/Emergency';
import emergencyService from '../services/emergencyService';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const reportEmergency = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { patientId, location, severity, notes } = req.body;
    
    const emergency = await emergencyService.reportEmergency({
      reportedBy: req.user!.userId,
      patientId: patientId || req.user!.userId,
      location,
      severity,
      notes
    });
    
    // Populate for response
    await emergency.populate('assignedDriverId assignedClinicianId');
    
    res.status(201).json({
      message: 'Emergency reported successfully',
      emergency
    });
  } catch (error) {
    logger.error('Report emergency error:', error);
    res.status(500).json({ error: 'Failed to report emergency' });
  }
};

export const getEmergencies = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, severity, page = '1', limit = '20' } = req.query;
    
    const query: any = {};
    
    // Filter based on user role
    if (req.user?.role === 'patient') {
      query.patientId = req.user.userId;
    } else if (req.user?.role === 'driver') {
      query.assignedDriverId = req.user.userId;
    }
    // Admins and clinicians can see all
    
    if (status) {
      query.status = status;
    }
    if (severity) {
      query.severity = severity;
    }
    
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;
    
    const [emergencies, total] = await Promise.all([
      Emergency.find(query)
        .populate('patientId', 'name email phone')
        .populate('reportedBy', 'name email')
        .populate('assignedDriverId', 'name email phone')
        .populate('assignedClinicianId', 'name email')
        .skip(skip)
        .limit(limitNum)
        .sort({ timestamp: -1 }),
      Emergency.countDocuments(query)
    ]);
    
    res.json({
      emergencies,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    logger.error('Get emergencies error:', error);
    res.status(500).json({ error: 'Failed to fetch emergencies' });
  }
};

export const getEmergency = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const emergency = await Emergency.findById(id)
      .populate('patientId', 'name email phone')
      .populate('reportedBy', 'name email')
      .populate('assignedDriverId', 'name email phone')
      .populate('assignedClinicianId', 'name email')
      .populate('assignedHospitalId');
    
    if (!emergency) {
      res.status(404).json({ error: 'Emergency not found' });
      return;
    }
    
    // Check authorization
    if (
      req.user?.role === 'patient' &&
      emergency.patientId._id.toString() !== req.user.userId
    ) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    
    res.json({ emergency });
  } catch (error) {
    logger.error('Get emergency error:', error);
    res.status(500).json({ error: 'Failed to fetch emergency' });
  }
};

export const assignDriver = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { driverId } = req.body;
    
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Only admins can assign drivers' });
      return;
    }
    
    const emergency = await emergencyService.assignDriver(
      id,
      driverId,
      req.user.userId
    );
    
    await emergency.populate('assignedDriverId', 'name email phone');
    
    res.json({
      message: 'Driver assigned successfully',
      emergency
    });
  } catch (error: any) {
    logger.error('Assign driver error:', error);
    res.status(400).json({ error: error.message || 'Failed to assign driver' });
  }
};

export const updateEmergencyStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const emergency = await Emergency.findById(id);
    if (!emergency) {
      res.status(404).json({ error: 'Emergency not found' });
      return;
    }
    
    // Check authorization
    const isDriver = emergency.assignedDriverId?.toString() === req.user?.userId;
    const isAdmin = req.user?.role === 'admin';
    
    if (!isDriver && !isAdmin) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    
    const updated = await emergencyService.updateStatus(
      id,
      status,
      req.user!.userId
    );
    
    await updated.populate('assignedDriverId assignedClinicianId');
    
    res.json({
      message: 'Emergency status updated',
      emergency: updated
    });
  } catch (error: any) {
    logger.error('Update emergency status error:', error);
    res.status(400).json({ error: error.message || 'Failed to update status' });
  }
};
