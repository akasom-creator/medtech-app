import { Request, Response } from 'express';
import Appointment from '../models/Appointment';
import appointmentService from '../services/appointmentService';
import notificationService from '../services/notificationService';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const bookAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { doctorId, startAt, endAt, notes } = req.body;
    const patientId = req.user?.role === 'patient' ? req.user.userId : req.body.patientId;
    
    if (!patientId) {
      res.status(400).json({ error: 'Patient ID required' });
      return;
    }
    
    const appointment = await appointmentService.bookAppointment({
      patientId,
      doctorId,
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      createdBy: req.user!.userId,
      source: req.user!.role === 'patient' ? 'patient' : 'admin'
    });
    
    // Notify doctor
    const doctor = await User.findById(doctorId);
    const patient = await User.findById(patientId);
    
    if (doctor && doctor.email && patient) {
      await notificationService.notifyAppointmentBooked(
        doctor.email,
        patient.name,
        new Date(startAt)
      );
    }
    
    logger.info(`Appointment booked: ${appointment._id}`);
    
    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error: any) {
    logger.error('Book appointment error:', error);
    res.status(400).json({ error: error.message || 'Failed to book appointment' });
  }
};

export const getAppointments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId, status, page = '1', limit = '20' } = req.query;
    
    const query: any = {};
    
    // Build query based on user role
    if (req.user?.role === 'patient') {
      query.patientId = req.user.userId;
    } else if (req.user?.role === 'doctor') {
      query.doctorId = req.user.userId;
    } else if (userId) {
      // Admins can filter by userId
      query.$or = [{ patientId: userId }, { doctorId: userId }];
    }
    
    if (status) {
      query.status = status;
    }
    
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;
    
    const [appointments, total] = await Promise.all([
      Appointment.find(query)
        .populate('patientId', 'name email phone')
        .populate('doctorId', 'name email phone')
        .skip(skip)
        .limit(limitNum)
        .sort({ startAt: -1 }),
      Appointment.countDocuments(query)
    ]);
    
    res.json({
      appointments,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    logger.error('Get appointments error:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};

export const updateAppointmentStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      res.status(404).json({ error: 'Appointment not found' });
      return;
    }
    
    // Check authorization
    if (
      req.user?.role !== 'admin' &&
      req.user?.userId !== appointment.doctorId.toString()
    ) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    
    appointment.status = status;
    if (notes) {
      appointment.notes = notes;
    }
    
    await appointment.save();
    
    logger.info(`Appointment ${id} status updated to ${status}`);
    
    res.json({ message: 'Appointment updated', appointment });
  } catch (error) {
    logger.error('Update appointment error:', error);
    res.status(500).json({ error: 'Failed to update appointment' });
  }
};

export const getAppointmentSlots = async (req: Request, res: Response): Promise<void> => {
  try {
    const { doctorId, date } = req.query;
    
    if (!doctorId || !date) {
      res.status(400).json({ error: 'doctorId and date required' });
      return;
    }
    
    const targetDate = new Date(date as string);
    const slots = await appointmentService.getAvailableSlots(
      doctorId as string,
      targetDate
    );
    
    res.json({ slots });
  } catch (error) {
    logger.error('Get slots error:', error);
    res.status(500).json({ error: 'Failed to fetch slots' });
  }
};
