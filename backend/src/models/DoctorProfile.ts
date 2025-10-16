import mongoose, { Schema, Document } from 'mongoose';
import { Schedule } from '../types';

export interface IDoctorProfile extends Document {
  userId: mongoose.Types.ObjectId;
  specializations: string[];
  qualifications: string;
  yearsExperience: number;
  schedule: Schedule[];
  consultationDurationMinutes: number;
  rating: number;
  hospitalId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const scheduleSchema = new Schema<Schedule>({
  dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
  from: { type: String, required: true }, // HH:mm
  to: { type: String, required: true }
}, { _id: false });

const doctorProfileSchema = new Schema<IDoctorProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    specializations: [{ type: String, trim: true, index: true }],
    qualifications: { type: String, default: '' },
    yearsExperience: { type: Number, default: 0 },
    schedule: [scheduleSchema],
    consultationDurationMinutes: { type: Number, default: 30 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital' }
  },
  { timestamps: true }
);

// Indexes
doctorProfileSchema.index({ specializations: 1, rating: -1 });
doctorProfileSchema.index({ hospitalId: 1 });

export default mongoose.model<IDoctorProfile>('DoctorProfile', doctorProfileSchema);
