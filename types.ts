export enum UserRole {
  Patient = 'Patient',
  Hospital = 'Hospital',
  Admin = 'Admin',
  Insurance = 'Insurance',
}

export type UserStatus = 'active' | 'inactive' | 'pending';

export interface Vital {
  id: string;
  type: 'BMI' | 'SPO₂' | 'Weight' | 'Height' | 'Blood Pressure';
  value: string;
  unit: string;
  timestamp: string;
  recordedBy: string;
}

export interface TestReport {
  id: string;
  name: string;
  date: string;
  uploadedBy: string;
  summary: string;
  aiInsights: string[];
  claimStatus?: 'Approved' | 'Pending' | 'Rejected';
}

export interface Prescription {
  id: string;
  medication: string;
  dosage: string;
  prescribedBy: string;
  uploadedBy: string;
  date: string;
  reason: string;
  claimStatus?: 'Approved' | 'Pending' | 'Rejected';
}

export interface ScanReport {
  id:string;
  type: string;
  date: string;
  uploadedBy: string;
  notes: string;
  claimStatus?: 'Approved' | 'Pending' | 'Rejected';
}

export interface PatientRecords {
  vitals: Vital[];
  testReports: TestReport[];
  prescriptions: Prescription[];
  scanReports: ScanReport[];
}

export interface Patient {
  name: string;
  globalHealthId: string;
  dob: string;
  bloodType: string;
  records: PatientRecords;
  password?: string;
  status: UserStatus;
  insurance?: {
    provider: string;
    policyNumber: string;
  };
}

export interface Hospital {
    id: string;
    name: string;
    email: string;
    password?: string;
    status: UserStatus;
}

export interface InsuranceProvider {
    id: string;
    name: string;
    adminUsername: string;
    password?: string;
    status: UserStatus;
}

export interface Alert {
    id: string;
    message: string;
    timestamp: string;
    type: 'info' | 'warning' | 'critical';
}

export interface Reminder {
    id: string;
    title: string;
    due: string;
    type: 'medication' | 'appointment' | 'general';
}