import sgMail from '@sendgrid/mail';
import twilio from 'twilio';
import { logger } from '../utils/logger';

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Initialize Twilio
const twilioClient = process.env.TWILIO_SID && process.env.TWILIO_TOKEN
  ? twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN)
  : null;

export interface EmailPayload {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface SMSPayload {
  to: string;
  message: string;
}

export interface PushPayload {
  userId: string;
  title: string;
  body: string;
  data?: any;
}

class NotificationService {
  async sendEmail(payload: EmailPayload): Promise<boolean> {
    try {
      if (!process.env.SENDGRID_API_KEY) {
        logger.warn('[EMAIL STUB] Email would be sent:', payload);
        return true;
      }
      
      await sgMail.send({
        to: payload.to,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@medtech.com',
        subject: payload.subject,
        text: payload.text,
        html: payload.html || payload.text
      });
      
      logger.info(`Email sent to ${payload.to}`);
      return true;
    } catch (error) {
      logger.error('Email send failed:', error);
      return false;
    }
  }
  
  async sendSMS(payload: SMSPayload): Promise<boolean> {
    try {
      if (!twilioClient) {
        logger.warn('[SMS STUB] SMS would be sent:', payload);
        return true;
      }
      
      await twilioClient.messages.create({
        body: payload.message,
        to: payload.to,
        from: process.env.TWILIO_PHONE
      });
      
      logger.info(`SMS sent to ${payload.to}`);
      return true;
    } catch (error) {
      logger.error('SMS send failed:', error);
      return false;
    }
  }
  
  async sendPush(payload: PushPayload): Promise<boolean> {
    try {
      // Placeholder for push notification implementation
      // Could integrate with Firebase Cloud Messaging, OneSignal, etc.
      logger.warn('[PUSH STUB] Push notification would be sent:', payload);
      return true;
    } catch (error) {
      logger.error('Push notification failed:', error);
      return false;
    }
  }
  
  // Convenience methods for common notifications
  async notifyAppointmentBooked(
    doctorEmail: string,
    patientName: string,
    appointmentTime: Date
  ): Promise<void> {
    await this.sendEmail({
      to: doctorEmail,
      subject: 'New Appointment Booked',
      text: `A new appointment has been booked with ${patientName} at ${appointmentTime.toLocaleString()}`
    });
  }
  
  async notifyEmergencyReported(
    recipientEmail: string,
    recipientPhone: string,
    location: string,
    severity: string
  ): Promise<void> {
    const message = `EMERGENCY ALERT: ${severity.toUpperCase()} severity at ${location}`;
    
    await Promise.all([
      this.sendEmail({
        to: recipientEmail,
        subject: 'Emergency Alert',
        text: message
      }),
      this.sendSMS({
        to: recipientPhone,
        message
      })
    ]);
  }
  
  async notifyDriverAssignment(
    driverEmail: string,
    driverPhone: string,
    emergencyId: string,
    location: string
  ): Promise<void> {
    const message = `You have been assigned to emergency ${emergencyId} at ${location}`;
    
    await Promise.all([
      this.sendEmail({
        to: driverEmail,
        subject: 'Emergency Assignment',
        text: message
      }),
      this.sendSMS({
        to: driverPhone,
        message
      })
    ]);
  }
}

export default new NotificationService();
