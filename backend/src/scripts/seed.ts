import 'dotenv/config';
import mongoose from 'mongoose';
import { hashPassword } from '../utils/hash';
import User from '../models/User';
import DoctorProfile from '../models/DoctorProfile';
import PatientRecord from '../models/PatientRecord';
import Driver from '../models/Driver';
import Hospital from '../models/Hospital';
import Appointment from '../models/Appointment';
import Emergency from '../models/Emergency';
import { logger } from '../utils/logger';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/medtech';

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    logger.info('Connected to MongoDB');
    
    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      DoctorProfile.deleteMany({}),
      PatientRecord.deleteMany({}),
      Driver.deleteMany({}),
      Hospital.deleteMany({}),
      Appointment.deleteMany({}),
      Emergency.deleteMany({})
    ]);
    logger.info('Cleared existing data');
    
    // Create password hash
    const password = await hashPassword('password123');
    
    // Create hospital
    const hospital = await Hospital.create({
      name: 'Central Medical Center',
      address: '123 Health Street, Medical City',
      location: { lat: 40.7128, lng: -74.0060 },
      phone: '+1234567890',
      email: 'info@centralmedical.com',
      capacity: 200,
      specialties: ['Cardiology', 'Neurology', 'Pediatrics', 'Emergency Medicine']
    });
    logger.info('Created hospital');
    
    // Create admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@medtech.com',
      passwordHashed: password,
      role: 'admin',
      phone: '+1234567890',
      hospitalId: hospital._id,
      onlineStatus: 'online'
    });
    logger.info('Created admin');
    
    // Create doctors
    const doctorData = [
      {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@medtech.com',
        specializations: ['Cardiology', 'Internal Medicine'],
        qualifications: 'MD, FACC, Board Certified Cardiologist',
        yearsExperience: 15,
        rating: 4.8
      },
      {
        name: 'Dr. Michael Chen',
        email: 'michael.chen@medtech.com',
        specializations: ['Neurology'],
        qualifications: 'MD, PhD, Board Certified Neurologist',
        yearsExperience: 12,
        rating: 4.9
      },
      {
        name: 'Dr. Emily Rodriguez',
        email: 'emily.rodriguez@medtech.com',
        specializations: ['Pediatrics'],
        qualifications: 'MD, Board Certified Pediatrician',
        yearsExperience: 8,
        rating: 4.7
      }
    ];
    
    const doctors = [];
    for (const doc of doctorData) {
      const user = await User.create({
        name: doc.name,
        email: doc.email,
        passwordHashed: password,
        role: 'doctor',
        phone: '+1234567890',
        hospitalId: hospital._id,
        onlineStatus: 'online'
      });
      
      const profile = await DoctorProfile.create({
        userId: user._id,
        specializations: doc.specializations,
        qualifications: doc.qualifications,
        yearsExperience: doc.yearsExperience,
        rating: doc.rating,
        consultationDurationMinutes: 30,
        hospitalId: hospital._id,
        schedule: [
          { dayOfWeek: 1, from: '09:00', to: '17:00' },
          { dayOfWeek: 2, from: '09:00', to: '17:00' },
          { dayOfWeek: 3, from: '09:00', to: '17:00' },
          { dayOfWeek: 4, from: '09:00', to: '17:00' },
          { dayOfWeek: 5, from: '09:00', to: '17:00' }
        ]
      });
      
      doctors.push(user);
    }
    logger.info(`Created ${doctors.length} doctors`);
    
    // Create nurses
    const nurses = [];
    for (let i = 1; i <= 5; i++) {
      const nurse = await User.create({
        name: `Nurse ${i}`,
        email: `nurse${i}@medtech.com`,
        passwordHashed: password,
        role: 'nurse',
        phone: `+123456789${i}`,
        hospitalId: hospital._id,
        onlineStatus: i <= 3 ? 'online' : 'offline'
      });
      nurses.push(nurse);
    }
    logger.info(`Created ${nurses.length} nurses`);
    
    // Create patients
    const patients = [];
    for (let i = 1; i <= 10; i++) {
      const patient = await User.create({
        name: `Patient ${i}`,
        email: `patient${i}@example.com`,
        passwordHashed: password,
        role: 'patient',
        phone: `+123456780${i}`,
        onlineStatus: i <= 5 ? 'online' : 'offline'
      });
      
      await PatientRecord.create({
        patientId: patient._id,
        demographics: {
          age: 25 + i * 3,
          gender: i % 2 === 0 ? 'Male' : 'Female',
          address: `${i} Patient Street, City`,
          bloodType: ['A+', 'B+', 'O+', 'AB+'][i % 4]
        },
        allergies: i % 3 === 0 ? ['Penicillin'] : [],
        medications: [],
        medicalHistory: [],
        vitals: [],
        documents: []
      });
      
      patients.push(patient);
    }
    logger.info(`Created ${patients.length} patients`);
    
    // Create drivers
    const drivers = [];
    const driverLocations = [
      { lat: 40.7128, lng: -74.0060 },
      { lat: 40.7580, lng: -73.9855 },
      { lat: 40.6782, lng: -73.9442 }
    ];
    
    for (let i = 1; i <= 3; i++) {
      const user = await User.create({
        name: `Driver ${i}`,
        email: `driver${i}@medtech.com`,
        passwordHashed: password,
        role: 'driver',
        phone: `+123456700${i}`,
        onlineStatus: 'online'
      });
      
      const driver = await Driver.create({
        userId: user._id,
        licenseNumber: `DL${1000 + i}`,
        vehiclePlate: `AMB-${100 + i}`,
        vehicleType: 'ambulance',
        available: true,
        currentLocation: driverLocations[i - 1],
        assignedEmergencies: []
      });
      
      drivers.push(user);
    }
    logger.info(`Created ${drivers.length} drivers`);
    
    // Create appointments
    const now = new Date();
    const appointments = [];
    
    for (let i = 0; i < 10; i++) {
      const startAt = new Date(now);
      startAt.setDate(startAt.getDate() + Math.floor(i / 2));
      startAt.setHours(9 + (i % 8), 0, 0, 0);
      
      const endAt = new Date(startAt);
      endAt.setMinutes(endAt.getMinutes() + 30);
      
      const statuses: any[] = ['pending', 'confirmed', 'confirmed', 'completed', 'cancelled'];
      
      const appointment = await Appointment.create({
        patientId: patients[i % patients.length]._id,
        doctorId: doctors[i % doctors.length]._id,
        hospitalId: hospital._id,
        startAt,
        endAt,
        status: statuses[i % statuses.length],
        createdBy: patients[i % patients.length]._id,
        source: 'patient',
        notes: `Appointment ${i + 1}`
      });
      
      appointments.push(appointment);
    }
    logger.info(`Created ${appointments.length} appointments`);
    
    // Create emergencies
    const emergency1 = await Emergency.create({
      reportedBy: patients[0]._id,
      patientId: patients[0]._id,
      location: {
        lat: 40.7128,
        lng: -74.0060,
        address: '456 Emergency Ave, City'
      },
      severity: 'high',
      status: 'assigned',
      assignedDriverId: drivers[0]._id,
      assignedHospitalId: hospital._id,
      timestamp: new Date(),
      notes: 'Chest pain, difficulty breathing',
      audit: [
        { userId: patients[0]._id.toString(), action: 'reported', timestamp: new Date() },
        { userId: admin._id.toString(), action: 'assigned_driver', timestamp: new Date() }
      ]
    });
    
    const emergency2 = await Emergency.create({
      reportedBy: patients[1]._id,
      patientId: patients[1]._id,
      location: {
        lat: 40.7580,
        lng: -73.9855,
        address: '789 Help Street, City'
      },
      severity: 'medium',
      status: 'reported',
      timestamp: new Date(),
      notes: 'Fall injury',
      audit: [
        { userId: patients[1]._id.toString(), action: 'reported', timestamp: new Date() }
      ]
    });
    
    logger.info('Created 2 emergencies');
    
    // Log credentials
    console.log('\n' + '='.repeat(60));
    console.log('SEED DATA CREATED SUCCESSFULLY');
    console.log('='.repeat(60));
    console.log('\nLogin Credentials (all passwords: password123):');
    console.log('\nAdmin:');
    console.log('  Email: admin@medtech.com');
    console.log('\nDoctors:');
    doctors.forEach(doc => console.log(`  Email: ${doc.email}`));
    console.log('\nNurses:');
    nurses.forEach(nurse => console.log(`  Email: ${nurse.email}`));
    console.log('\nPatients:');
    patients.slice(0, 3).forEach(patient => console.log(`  Email: ${patient.email}`));
    console.log('  ... and 7 more patients (patient4-patient10@example.com)');
    console.log('\nDrivers:');
    drivers.forEach(driver => console.log(`  Email: ${driver.email}`));
    console.log('\n' + '='.repeat(60) + '\n');
    
    await mongoose.connection.close();
    logger.info('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Seed failed:', error);
    process.exit(1);
  }
};

seedDatabase();
