import { Request, Response } from 'express';
import User from '../models/User';
import DoctorProfile from '../models/DoctorProfile';
import appointmentService from '../services/appointmentService';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const searchDoctors = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      specialization, 
      hospitalId, 
      onlineNow,
      minRating,
      page = '1', 
      limit = '20' 
    } = req.query;
    
    // Build query for users
    const userQuery: any = { role: 'doctor' };
    if (onlineNow === 'true') {
      userQuery.onlineStatus = { $in: ['online', 'busy'] };
    }
    if (hospitalId) {
      userQuery.hospitalId = hospitalId;
    }
    
    // Build query for profiles
    const profileQuery: any = {};
    if (specialization) {
      profileQuery.specializations = specialization;
    }
    if (minRating) {
      profileQuery.rating = { $gte: parseFloat(minRating as string) };
    }
    
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;
    
    // Find matching doctor profiles
    const profiles = await DoctorProfile.find(profileQuery)
      .populate({
        path: 'userId',
        match: userQuery,
        select: '-passwordHashed'
      })
      .skip(skip)
      .limit(limitNum)
      .sort({ rating: -1 });
    
    // Filter out profiles where user match failed
    const validProfiles = profiles.filter(p => p.userId);
    
    const total = await DoctorProfile.countDocuments(profileQuery);
    
    res.json({
      doctors: validProfiles,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    logger.error('Search doctors error:', error);
    res.status(500).json({ error: 'Failed to search doctors' });
  }
};

export const getDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const profile = await DoctorProfile.findOne({ userId: id })
      .populate('userId', '-passwordHashed')
      .populate('hospitalId');
    
    if (!profile) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }
    
    res.json({ doctor: profile });
  } catch (error) {
    logger.error('Get doctor error:', error);
    res.status(500).json({ error: 'Failed to fetch doctor' });
  }
};

export const updateDoctor = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    // Check authorization
    if (req.user?.role !== 'admin' && req.user?.userId !== id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    
    const {
      specializations,
      qualifications,
      yearsExperience,
      schedule,
      consultationDurationMinutes
    } = req.body;
    
    const profile = await DoctorProfile.findOneAndUpdate(
      { userId: id },
      {
        specializations,
        qualifications,
        yearsExperience,
        schedule,
        consultationDurationMinutes
      },
      { new: true, runValidators: true }
    ).populate('userId', '-passwordHashed');
    
    if (!profile) {
      res.status(404).json({ error: 'Doctor profile not found' });
      return;
    }
    
    logger.info(`Doctor profile updated: ${id}`);
    
    res.json({ message: 'Profile updated', doctor: profile });
  } catch (error) {
    logger.error('Update doctor error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const getDoctorAvailability = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { date } = req.query;
    
    if (!date) {
      res.status(400).json({ error: 'Date parameter required' });
      return;
    }
    
    const targetDate = new Date(date as string);
    const slots = await appointmentService.getAvailableSlots(id, targetDate);
    
    res.json({ slots });
  } catch (error) {
    logger.error('Get availability error:', error);
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
};
