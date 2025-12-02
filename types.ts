
export enum Role {
  ADMIN = 'admin',
  STAFF = 'staff',
  CLIENT = 'client'
}

export interface User {
  id: number | string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  status?: 'Active' | 'Blocked'; 
}

export interface Service {
  id: number | string;
  name: string;
  price: number;
  duration: number;
  category: 'Haircut' | 'Rebond' | 'Rebond with Brazilian' | 'Keratin Wax' | 'Brazilian Botox' | 'Highlights' | 'Eyelash Extension' | 'Manicure/Pedicure' | 'Treatment';
  image: string;
  isActive: boolean;
  description?: string;
}

export interface StaffMember {
  id: number | string;
  name: string;
  specialties: (number | string)[];
  image: string;
  rating: number;
  email?: string;
  isActive: boolean;
}

export enum AppointmentStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
  REJECTED = 'Rejected'
}

export interface Review {
    rating: number;
    comment: string;
}

export interface Appointment {
  id: number | string;
  clientId: number | string;
  staffId: number | string;
  serviceId: number | string;
  date: string; 
  time: string; 
  status: AppointmentStatus;
  notes?: string;
  price: number;
  review?: Review;
}

export interface Availability {
    id: number | string;
    staffId: number | string;
    date: string;
    time: string;
    status: 'Available' | 'Unavailable';
}

export interface Notification {
    id: number | string;
    userId: number | string;
    type: 'booking' | 'cancellation' | 'system';
    message: string;
    date: string;
    isRead: boolean;
}

export interface ChartData {
  name: string;
  value: number;
}

export interface AnalyticsData {
  revenue: ChartData[];
  servicePopularity: ChartData[];
  totalBookings: number;
  totalRevenue: number;
  activeStaff: number;
}
