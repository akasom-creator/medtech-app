import mongoose, { Schema, Document } from 'mongoose';
import { UserRole, OnlineStatus } from '../types';

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHashed: string;
  role: UserRole;
  hospitalId?: mongoose.Types.ObjectId;
  metadata?: any;
  profilePhotoUrl?: string;
  onlineStatus: OnlineStatus;
  lastSeen: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    passwordHashed: { type: String, required: true },
    role: { 
      type: String, 
      required: true, 
      enum: ['admin', 'doctor', 'nurse', 'patient', 'driver'],
      index: true
    },
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital' },
    metadata: { type: Schema.Types.Mixed, default: {} },
    profilePhotoUrl: { type: String },
    onlineStatus: { 
      type: String, 
      enum: ['online', 'offline', 'busy'], 
      default: 'offline' 
    },
    lastSeen: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

// Indexes for performance
userSchema.index({ role: 1, onlineStatus: 1 });
userSchema.index({ hospitalId: 1, role: 1 });

export default mongoose.model<IUser>('User', userSchema);
