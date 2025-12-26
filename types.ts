
export enum UserRole {
  ADMIN = 'ADMIN',
  CUSTOMER = 'CUSTOMER',
  WORKER = 'WORKER'
}

export enum JobStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  walletBalance: number;
}

export interface Worker extends User {
  skills: string[];
  rating: number;
  aadhaarId?: string;
  photoProof?: string;
  otherIdProof?: string;
  verified: boolean;
  registrationComplete: boolean; // New flag for completed profile
  location: {
    lat: number;
    lng: number;
  };
  jobsDone: number;
  weeklyEarnings: number;
}

export interface Job {
  id: string;
  customerId: string;
  workerId?: string;
  serviceType: string;
  description: string;
  status: JobStatus;
  amount: number;
  createdAt: number;
  distance?: number;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  description: string;
  timestamp: number;
}
