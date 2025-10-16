import mongoose, { Schema, Document } from 'mongoose';
import { Location } from '../types';

export interface IDriver extends Document {
  userId: mongoose.Types.ObjectId;
  licenseNumber: string;
  vehiclePlate: string;
  vehicleType: string;
  available: boolean;
  currentLocation: Location;
  assignedEmergencies: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const locationSchema = new Schema<Location>({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  updatedAt: { type: Date, default: Date.now }
}, { _id: false });

const driverSchema = new Schema<IDriver>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    licenseNumber: { type: String, required: true, unique: true },
    vehiclePlate: { type: String, required: true },
    vehicleType: { type: String, default: 'ambulance' },
    available: { type: Boolean, default: true, index: true },
    currentLocation: { type: locationSchema, required: true },
    assignedEmergencies: [{ type: Schema.Types.ObjectId, ref: 'Emergency' }]
  },
  { timestamps: true }
);

// Geospatial index for location-based queries
driverSchema.index({ 'currentLocation.lat': 1, 'currentLocation.lng': 1 });

// Compound index for finding available drivers
driverSchema.index({ available: 1, 'currentLocation.lat': 1, 'currentLocation.lng': 1 });

export default mongoose.model<IDriver>('Driver', driverSchema);
