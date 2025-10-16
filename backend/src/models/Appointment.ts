import mongoose, { Schema, Document } from 'mongoose';
import { AppointmentStatus, AppointmentSource } from '../types';

export interface IAppointment extends Document {
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  hospitalId?: mongoose.Types.ObjectId;
  startAt: Date;
  endAt: Date;
  status: AppointmentStatus;
  createdBy: mongoose.Types.ObjectId;
  source: AppointmentSource;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital' },
    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true },
    status: { 
      type: String, 
      required: true, 
      enum: ['pending', 'confirmed', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
      index: true
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    source: { 
      type: String, 
      required: true, 
      enum: ['patient', 'admin', 'system'],
      default: 'patient'
    },
    notes: { type: String }
  },
  { timestamps: true }
);

// Unique compound index to prevent double-booking
appointmentSchema.index({ doctorId: 1, startAt: 1 }, { unique: true });

// Index for date range queries
appointmentSchema.index({ startAt: 1, endAt: 1 });
appointmentSchema.index({ status: 1, startAt: 1 });

export default mongoose.model<IAppointment>('Appointment', appointmentSchema);
