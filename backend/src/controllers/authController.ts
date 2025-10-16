import { Request, Response } from 'express';
import User from '../models/User';
import PatientRecord from '../models/PatientRecord';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateToken } from '../utils/jwt';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone } = req.body;
    
    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }
    
    // Hash password
    const passwordHashed = await hashPassword(password);
    
    // Create user (patients only can self-register)
    const user = await User.create({
      name,
      email,
      phone,
      passwordHashed,
      role: 'patient'
    });
    
    // Create patient record
    await PatientRecord.create({
      patientId: user._id,
      demographics: {},
      medicalHistory: [],
      allergies: [],
      medications: [],
      vitals: [],
      documents: []
    });
    
    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email
    });
    
    logger.info(`New user registered: ${user.email}`);
    
    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }
    
    // Verify password
    const isValid = await comparePassword(password, user.passwordHashed);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }
    
    // Update online status
    user.onlineStatus = 'online';
    user.lastSeen = new Date();
    await user.save();
    
    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email
    });
    
    logger.info(`User logged in: ${user.email}`);
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        hospitalId: user.hospitalId,
        profilePhotoUrl: user.profilePhotoUrl
      }
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    
    const user = await User.findById(req.user.userId).select('-passwordHashed');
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

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    
    // Update online status
    await User.findByIdAndUpdate(req.user.userId, {
      onlineStatus: 'offline',
      lastSeen: new Date()
    });
    
    logger.info(`User logged out: ${req.user.email}`);
    
    res.json({ message: 'Logout successful' });
  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
};
