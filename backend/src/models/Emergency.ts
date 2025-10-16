import mongoose, { Schema, Document } from 'mongoose';
import { EmergencyStatus, EmergencySeverity, Location, AuditEntry } from '../types';

export interface IEmergency extends Document {
  reportedBy: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  location: Location;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  assignedDriverId?: mongoose.Types.ObjectId;
  assignedClinicianId?: mongoose.Types.ObjectId;
  assignedHospitalId?: mongoose.Types.ObjectId;
  timestamp: Date;
  notes?: string;
  audit: AuditEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const locationSchema = new Schema<Location>({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  address: { type: String }
}, { _id: false });

const auditEntrySchema = new Schema<AuditEntry>({
  userId: { type: String, required: true },
  action: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const emergencySchema = new Schema<IEmergency>(
  {
    reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    location: { type: locationSchema, required: true },
    severity: { 
      type: String, 
      required: true, 
      enum: ['low', 'medium', 'high'],
      default: 'medium',
      index: true
    },
    status: { 
      type: String, 
      required: true, 
      enum: ['reported', 'assigned', 'en_route', 'arrived', 'resolved'],
      default: 'reported',
      index: true
    },
    assignedDriverId: { type: Schema.Types.ObjectId, ref: 'User' },
    assignedClinicianId: { type: Schema.Types.ObjectId, ref: 'User' },
    assignedHospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital' },
    timestamp: { type: Date, default: Date.now, index: true },
    notes: { type: String },
    audit: [auditEntrySchema]
  },
  { timestamps: true }
);

// Geospatial index for location-based queries
emergencySchema.index({ 'location.lat': 1, 'location.lng': 1 });

// Compound index for active emergencies
emergencySchema.index({ status: 1, timestamp: -1 });

export default mongoose.model<IEmergency>('Emergency', emergencySchema);
