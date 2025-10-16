import { Request, Response } from 'express';
import User from '../models/User';
import Driver from '../models/Driver';
import { hashPassword } from '../utils/hash';
import { findNearest } from '../utils/distance';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const createDriver = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Only admins can create driver accounts' });
      return;
    }
    
    const {
      name,
      email,
      password,
      phone,
      licenseNumber,
      vehiclePlate,
      vehicleType,
      currentLocation
    } = req.body;
    
    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }
    
    // Create user
    const passwordHashed = await hashPassword(password);
    const user = await User.create({
      name,
      email,
      phone,
      passwordHashed,
      role: 'driver'
    });
    
    // Create driver profile
    const driver = await Driver.create({
      userId: user._id,
      licenseNumber,
      vehiclePlate,
      vehicleType: vehicleType || 'ambulance',
      available: true,
      currentLocation,
      assignedEmergencies: []
    });
    
    logger.info(`Driver created: ${user.email}`);
    
    res.status(201).json({
      message: 'Driver created successfully',
      driver: {
        ...driver.toObject(),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone
        }
      }
    });
  } catch (error) {
    logger.error('Create driver error:', error);
    res.status(500).json({ error: 'Failed to create driver' });
  }
};

export const getAvailableDrivers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { near, radius = '50' } = req.query;
    
    let query: any = { available: true };
    
    const drivers = await Driver.find(query).populate('userId', 'name email phone onlineStatus');
    
    // If location provided, sort by distance
    if (near && typeof near === 'string') {
      const [lat, lng] = near.split(',').map(parseFloat);
      
      if (!isNaN(lat) && !isNaN(lng)) {
        const radiusNum = parseFloat(radius as string);
        const nearest = findNearest(lat, lng, drivers, drivers.length)
          .filter(d => d.distance <= radiusNum);
        
        res.json({ drivers: nearest });
        return;
      }
    }
    
    res.json({ drivers });
  } catch (error) {
    logger.error('Get available drivers error:', error);
    res.status(500).json({ error: 'Failed to fetch drivers' });
  }
};

export const updateDriverLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { lat, lng } = req.body;
    
    // Check authorization
    if (req.user?.role !== 'admin' && req.user?.userId !== id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    
    const driver = await Driver.findOneAndUpdate(
      { userId: id },
      {
        currentLocation: {
          lat,
          lng,
          updatedAt: new Date()
        }
      },
      { new: true }
    ).populate('userId', 'name email phone');
    
    if (!driver) {
      res.status(404).json({ error: 'Driver not found' });
      return;
    }
    
    res.json({ message: 'Location updated', driver });
  } catch (error) {
    logger.error('Update driver location error:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
};

export const updateDriverAvailability = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { available } = req.body;
    
    // Check authorization
    if (req.user?.role !== 'admin' && req.user?.userId !== id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    
    const driver = await Driver.findOneAndUpdate(
      { userId: id },
      { available },
      { new: true }
    ).populate('userId', 'name email phone');
    
    if (!driver) {
      res.status(404).json({ error: 'Driver not found' });
      return;
    }
    
    logger.info(`Driver ${id} availability: ${available}`);
    
    res.json({ message: 'Availability updated', driver });
  } catch (error) {
    logger.error('Update driver availability error:', error);
    res.status(500).json({ error: 'Failed to update availability' });
  }
};

export const getDriver = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const driver = await Driver.findOne({ userId: id })
      .populate('userId', 'name email phone onlineStatus')
      .populate('assignedEmergencies');
    
    if (!driver) {
      res.status(404).json({ error: 'Driver not found' });
      return;
    }
    
    res.json({ driver });
  } catch (error) {
    logger.error('Get driver error:', error);
    res.status(500).json({ error: 'Failed to fetch driver' });
  }
};
