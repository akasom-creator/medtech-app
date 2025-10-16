import Emergency, { IEmergency } from '../models/Emergency';
import Driver from '../models/Driver';
import User from '../models/User';
import { findNearest } from '../utils/distance';
import { logger } from '../utils/logger';
import notificationService from './notificationService';

class EmergencyService {
  /**
   * Report a new emergency and attempt auto-assignment
   */
  async reportEmergency(data: {
    reportedBy: string;
    patientId: string;
    location: { lat: number; lng: number; address?: string };
    severity: 'low' | 'medium' | 'high';
    notes?: string;
  }): Promise<IEmergency> {
    // Create emergency record
    const emergency = await Emergency.create({
      ...data,
      status: 'reported',
      timestamp: new Date(),
      audit: [{
        userId: data.reportedBy,
        action: 'reported',
        timestamp: new Date()
      }]
    });
    
    logger.info(`Emergency reported: ${emergency._id}`);
    
    // Find nearest available drivers
    const availableDrivers = await Driver.find({ available: true }).populate('userId');
    
    if (availableDrivers.length > 0) {
      const nearest = findNearest(
        data.location.lat,
        data.location.lng,
        availableDrivers,
        3
      );
      
      // Attempt to auto-assign to nearest driver
      if (nearest.length > 0) {
        const assignedDriver = nearest[0];
        
        await this.assignDriver(
          emergency._id.toString(),
          assignedDriver.userId.toString(),
          data.reportedBy
        );
        
        // Notify driver
        const driverUser = await User.findById(assignedDriver.userId);
        if (driverUser && driverUser.email && driverUser.phone) {
          await notificationService.notifyDriverAssignment(
            driverUser.email,
            driverUser.phone,
            emergency._id.toString(),
            data.location.address || `${data.location.lat}, ${data.location.lng}`
          );
        }
      }
    }
    
    // Notify admins
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      if (admin.email && admin.phone) {
        await notificationService.notifyEmergencyReported(
          admin.email,
          admin.phone,
          data.location.address || `${data.location.lat}, ${data.location.lng}`,
          data.severity
        );
      }
    }
    
    return emergency;
  }
  
  /**
   * Assign a driver to an emergency
   */
  async assignDriver(
    emergencyId: string,
    driverId: string,
    assignedBy: string
  ): Promise<IEmergency> {
    const emergency = await Emergency.findById(emergencyId);
    if (!emergency) {
      throw new Error('Emergency not found');
    }
    
    const driver = await Driver.findOne({ userId: driverId });
    if (!driver) {
      throw new Error('Driver not found');
    }
    
    if (!driver.available) {
      throw new Error('Driver is not available');
    }
    
    // Update emergency
    emergency.assignedDriverId = driver.userId;
    emergency.status = 'assigned';
    emergency.audit.push({
      userId: assignedBy,
      action: `assigned_driver_${driverId}`,
      timestamp: new Date()
    });
    
    await emergency.save();
    
    // Update driver
    driver.assignedEmergencies.push(emergency._id);
    await driver.save();
    
    logger.info(`Driver ${driverId} assigned to emergency ${emergencyId}`);
    
    return emergency;
  }
  
  /**
   * Update emergency status
   */
  async updateStatus(
    emergencyId: string,
    status: 'reported' | 'assigned' | 'en_route' | 'arrived' | 'resolved',
    userId: string
  ): Promise<IEmergency> {
    const emergency = await Emergency.findById(emergencyId);
    if (!emergency) {
      throw new Error('Emergency not found');
    }
    
    emergency.status = status;
    emergency.audit.push({
      userId,
      action: `status_${status}`,
      timestamp: new Date()
    });
    
    await emergency.save();
    
    logger.info(`Emergency ${emergencyId} status updated to ${status}`);
    
    return emergency;
  }
}

export default new EmergencyService();
