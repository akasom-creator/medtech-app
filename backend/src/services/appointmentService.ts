import Appointment, { IAppointment } from '../models/Appointment';
import DoctorProfile from '../models/DoctorProfile';
import User from '../models/User';
import { Schedule } from '../types';
import { logger } from '../utils/logger';

class AppointmentService {
  /**
   * Check if a doctor is available at a given time slot
   */
  async checkAvailability(
    doctorId: string,
    startAt: Date,
    endAt: Date
  ): Promise<boolean> {
    // Check for existing appointments
    const conflictingAppointment = await Appointment.findOne({
      doctorId,
      status: { $nin: ['cancelled', 'rejected'] },
      $or: [
        { startAt: { $lt: endAt }, endAt: { $gt: startAt } }
      ]
    });
    
    if (conflictingAppointment) {
      return false;
    }
    
    // Check if time falls within doctor's schedule
    const doctorProfile = await DoctorProfile.findOne({ userId: doctorId });
    if (!doctorProfile) {
      return false;
    }
    
    const dayOfWeek = startAt.getDay();
    const scheduleForDay = doctorProfile.schedule.find(s => s.dayOfWeek === dayOfWeek);
    
    if (!scheduleForDay) {
      return false; // Doctor doesn't work on this day
    }
    
    const startTime = `${startAt.getHours().toString().padStart(2, '0')}:${startAt.getMinutes().toString().padStart(2, '0')}`;
    const endTime = `${endAt.getHours().toString().padStart(2, '0')}:${endAt.getMinutes().toString().padStart(2, '0')}`;
    
    return startTime >= scheduleForDay.from && endTime <= scheduleForDay.to;
  }
  
  /**
   * Generate available time slots for a doctor on a specific date
   */
  async getAvailableSlots(
    doctorId: string,
    date: Date
  ): Promise<{ startAt: Date; endAt: Date }[]> {
    const doctorProfile = await DoctorProfile.findOne({ userId: doctorId });
    if (!doctorProfile) {
      return [];
    }
    
    const dayOfWeek = date.getDay();
    const scheduleForDay = doctorProfile.schedule.find(s => s.dayOfWeek === dayOfWeek);
    
    if (!scheduleForDay) {
      return []; // Doctor doesn't work on this day
    }
    
    // Parse schedule times
    const [startHour, startMin] = scheduleForDay.from.split(':').map(Number);
    const [endHour, endMin] = scheduleForDay.to.split(':').map(Number);
    
    const slots: { startAt: Date; endAt: Date }[] = [];
    const slotDuration = doctorProfile.consultationDurationMinutes;
    
    // Generate all possible slots
    const currentSlot = new Date(date);
    currentSlot.setHours(startHour, startMin, 0, 0);
    
    const dayEnd = new Date(date);
    dayEnd.setHours(endHour, endMin, 0, 0);
    
    while (currentSlot < dayEnd) {
      const slotEnd = new Date(currentSlot.getTime() + slotDuration * 60000);
      
      if (slotEnd <= dayEnd) {
        slots.push({
          startAt: new Date(currentSlot),
          endAt: slotEnd
        });
      }
      
      currentSlot.setTime(slotEnd.getTime());
    }
    
    // Filter out booked slots
    const bookedAppointments = await Appointment.find({
      doctorId,
      startAt: {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59, 999))
      },
      status: { $nin: ['cancelled', 'rejected'] }
    });
    
    return slots.filter(slot => {
      return !bookedAppointments.some(apt => 
        slot.startAt < apt.endAt && slot.endAt > apt.startAt
      );
    });
  }
  
  /**
   * Book an appointment with conflict prevention
   */
  async bookAppointment(data: {
    patientId: string;
    doctorId: string;
    startAt: Date;
    endAt: Date;
    createdBy: string;
    source: 'patient' | 'admin' | 'system';
  }): Promise<IAppointment> {
    // Check availability
    const isAvailable = await this.checkAvailability(
      data.doctorId,
      data.startAt,
      data.endAt
    );
    
    if (!isAvailable) {
      throw new Error('This time slot is not available');
    }
    
    // Create appointment
    const appointment = await Appointment.create(data);
    
    logger.info(`Appointment booked: ${appointment._id}`);
    return appointment;
  }
}

export default new AppointmentService();
