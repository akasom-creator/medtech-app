import mongoose, { Schema, Document } from 'mongoose';

interface Demographics {
  age?: number;
  gender?: string;
  address?: string;
  bloodType?: string;
}

interface MedicalHistoryEntry {
  date: Date;
  notes: string;
  clinicianId: mongoose.Types.ObjectId;
}

interface Medication {
  name: string;
  dose: string;
  from: Date;
  to?: Date;
}

interface Vital {
  type: string; // e.g., blood_pressure, heart_rate, temperature
  value: string;
  unit: string;
  recordedAt: Date;
}

interface MedicalDocument {
  url: string;
  type: string; // e.g., lab_report, xray, prescription
  uploadedBy: mongoose.Types.ObjectId;
  uploadedAt: Date;
}

export interface IPatientRecord extends Document {
  patientId: mongoose.Types.ObjectId;
  demographics: Demographics;
  medicalHistory: MedicalHistoryEntry[];
  allergies: string[];
  medications: Medication[];
  vitals: Vital[];
  documents: MedicalDocument[];
  createdAt: Date;
  updatedAt: Date;
}

const patientRecordSchema = new Schema<IPatientRecord>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    demographics: {
      age: Number,
      gender: String,
      address: String,
      bloodType: String
    },
    medicalHistory: [{
      date: { type: Date, required: true },
      notes: { type: String, required: true },
      clinicianId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
    }],
    allergies: [{ type: String }],
    medications: [{
      name: { type: String, required: true },
      dose: { type: String, required: true },
      from: { type: Date, required: true },
      to: Date
    }],
    vitals: [{
      type: { type: String, required: true },
      value: { type: String, required: true },
      unit: { type: String, required: true },
      recordedAt: { type: Date, required: true }
    }],
    documents: [{
      url: { type: String, required: true },
      type: { type: String, required: true },
      uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      uploadedAt: { type: Date, default: Date.now }
    }]
  },
  { timestamps: true }
);

// Index for querying vitals by date
patientRecordSchema.index({ 'vitals.recordedAt': -1 });

export default mongoose.model<IPatientRecord>('PatientRecord', patientRecordSchema);
