import mongoose, { Schema, Document } from 'mongoose';
import { Location } from '../types';

export interface IHospital extends Document {
  name: string;
  address: string;
  location: Location;
  phone: string;
  email: string;
  capacity: number;
  specialties: string[];
  createdAt: Date;
  updatedAt: Date;
}

const locationSchema = new Schema<Location>({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  address: { type: String }
}, { _id: false });

const hospitalSchema = new Schema<IHospital>(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true },
    location: { type: locationSchema, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    capacity: { type: Number, default: 100 },
    specialties: [{ type: String }]
  },
  { timestamps: true }
);

// Geospatial index
hospitalSchema.index({ 'location.lat': 1, 'location.lng': 1 });

export default mongoose.model<IHospital>('Hospital', hospitalSchema);
