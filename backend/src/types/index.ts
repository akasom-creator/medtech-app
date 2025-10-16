export type UserRole = 'admin' | 'doctor' | 'nurse' | 'patient' | 'driver';
export type OnlineStatus = 'online' | 'offline' | 'busy';
export type AppointmentStatus = 'pending' | 'confirmed' | 'rejected' | 'completed' | 'cancelled';
export type EmergencyStatus = 'reported' | 'assigned' | 'en_route' | 'arrived' | 'resolved';
export type EmergencySeverity = 'low' | 'medium' | 'high';
export type AppointmentSource = 'patient' | 'admin' | 'system';

export interface Location {
  lat: number;
  lng: number;
  address?: string;
  updatedAt?: Date;
}

export interface Schedule {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  from: string; // HH:mm format
  to: string;
}

export interface JWTPayload {
  userId: string;
  role: UserRole;
  email: string;
}

export interface AuditEntry {
  userId: string;
  action: string;
  timestamp: Date;
}
