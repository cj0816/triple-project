
import { User, Service, StaffMember, Appointment, AppointmentStatus, AnalyticsData, Role, Availability, Notification, Review } from '../types';

// !!! IMPORTANT !!! 
// Set this to false to connect to the local Node/MongoDB backend (http://localhost:5001).
const USE_MOCK = true; 
const API_URL = 'http://localhost:5001/api'; // Changed to 5001

// --- LOCAL STORAGE HELPERS ---
const getStorage = <T>(key: string, defaultData: T): T => {
    try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : defaultData;
    } catch (e) {
        console.error(`Error parsing ${key} from localStorage`, e);
        return defaultData;
    }
};

const setStorage = (key: string, data: any) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error(`Error saving ${key} to localStorage`, e);
    }
};

// --- DEFAULT DATA (Used if LocalStorage is empty) ---
const DEFAULT_USERS: User[] = [
  { id: 1, name: 'Admin User', email: 'admin@salon.com', role: Role.ADMIN, avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=ED46DA&color=fff', status: 'Active' },
  { id: 2, name: 'John Russel', email: 'john@salon.com', role: Role.STAFF, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', status: 'Active' },
  { id: 3, name: 'Pauline Joy', email: 'pauline@salon.com', role: Role.STAFF, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80', status: 'Active' },
  { id: 4, name: 'Client One', email: 'client@gmail.com', role: Role.CLIENT, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80', status: 'Active' },
  { id: 5, name: 'Carl Joseph', email: 'carl@gmail.com', role: Role.STAFF, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80', status: 'Active' },
  { id: 6, name: 'CJ Client', email: 'cj@gmail.com', role: Role.CLIENT, avatar: 'https://ui-avatars.com/api/?name=CJ+Client&background=random', status: 'Blocked' },
];

const DEFAULT_SERVICES: Service[] = [
  { 
    id: 1, 
    name: 'Precision Haircut', 
    price: 50, 
    duration: 45, 
    category: 'Haircut', 
    image: 'https://images.unsplash.com/photo-1593269233759-427fa69cc09e?auto=format&fit=crop&w=300&q=80', 
    isActive: true,
    description: 'A precision cut tailored to your face shape and lifestyle, finished with a professional blowout.' 
  },
  { 
    id: 2, 
    name: 'Luxury Pedicure', 
    price: 180, 
    duration: 60, 
    category: 'Manicure/Pedicure', 
    image: 'https://images.unsplash.com/photo-1519014816548-bf5fe059e98b?auto=format&fit=crop&w=300&q=80', 
    isActive: true,
    description: 'Relax with a warm foot soak, exfoliation, and nail shaping, followed by your choice of premium polish.' 
  },
  { 
    id: 3, 
    name: 'Brazilian Botox', 
    price: 250, 
    duration: 90, 
    category: 'Brazilian Botox', 
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=300&q=80', 
    isActive: true,
    description: 'Deep conditioning treatment to smooth and restore hair health.' 
  },
  { 
    id: 4, 
    name: 'Gel Manicure', 
    price: 120, 
    duration: 45, 
    category: 'Manicure/Pedicure', 
    image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=300&q=80', 
    isActive: true,
    description: 'Classic nail care including cuticle treatment, shaping, and a relaxing hand massage.' 
  },
  { 
    id: 5, 
    name: 'Classic Rebond', 
    price: 300, 
    duration: 120, 
    category: 'Rebond', 
    image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=300&q=80', 
    isActive: true,
    description: 'Straighten and smooth your hair for a sleek look.' 
  },
];

const DEFAULT_STAFF: StaffMember[] = [
  { id: 2, name: 'John Russel', specialties: [1, 4, 5], image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', rating: 4.8, email: 'john@salon.com', isActive: true },
  { id: 3, name: 'Pauline Joy', specialties: [2, 3, 4], image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80', rating: 4.9, email: 'pauline@salon.com', isActive: true },
  { id: 5, name: 'Carl Joseph', specialties: [1, 3], image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80', rating: 4.6, email: 'carl@gmail.com', isActive: true },
];

const DEFAULT_APPOINTMENTS: Appointment[] = [
  { id: 104, clientId: 4, staffId: 2, serviceId: 1, date: '2025-04-02', time: '10:00', status: AppointmentStatus.PENDING, price: 50 },
  { id: 105, clientId: 4, staffId: 5, serviceId: 3, date: '2025-04-02', time: '16:00', status: AppointmentStatus.PENDING, price: 250 },
  { id: 101, clientId: 4, staffId: 2, serviceId: 1, date: '2025-03-31', time: '15:00', status: AppointmentStatus.CONFIRMED, price: 50 },
  { id: 102, clientId: 4, staffId: 3, serviceId: 2, date: '2025-03-29', time: '14:00', status: AppointmentStatus.CONFIRMED, price: 180 },
  { id: 103, clientId: 6, staffId: 3, serviceId: 3, date: '2025-03-29', time: '09:00', status: AppointmentStatus.CANCELLED, price: 250 },
  { 
      id: 96, 
      clientId: 4, 
      staffId: 2, 
      serviceId: 1, 
      date: '2025-03-15', 
      time: '10:00', 
      status: AppointmentStatus.COMPLETED, 
      price: 180,
      review: { rating: 5, comment: "Amazing service! John was very professional." }
  },
  { id: 95, clientId: 4, staffId: 2, serviceId: 1, date: '2025-03-10', time: '09:00', status: AppointmentStatus.COMPLETED, price: 50 },
];

const DEFAULT_AVAILABILITY: Availability[] = [
    { id: 1, staffId: 2, date: '2025-03-29', time: '09:00', status: 'Unavailable' },
    { id: 2, staffId: 2, date: '2025-03-29', time: '14:00', status: 'Available' },
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
    { id: 1, userId: 2, type: 'booking', message: 'New booking from Client One', date: '2025-03-28 09:00 AM', isRead: false },
    { id: 2, userId: 2, type: 'system', message: 'Your schedule has been updated', date: '2025-03-27 02:30 PM', isRead: true },
];

// --- ACTIVE DATA STORE (Loaded from LocalStorage or Default) ---
let MOCK_USERS = getStorage('salon_users', DEFAULT_USERS);
let MOCK_SERVICES = getStorage('salon_services', DEFAULT_SERVICES);
let MOCK_STAFF = getStorage('salon_staff', DEFAULT_STAFF);
let MOCK_APPOINTMENTS = getStorage('salon_appointments', DEFAULT_APPOINTMENTS);
let MOCK_AVAILABILITY = getStorage('salon_availability', DEFAULT_AVAILABILITY);
let MOCK_NOTIFICATIONS = getStorage('salon_notifications', DEFAULT_NOTIFICATIONS);

export const MOCK_ANALYTICS: AnalyticsData = {
  totalBookings: 12,
  totalRevenue: 1010,
  activeStaff: 3,
  revenue: [
    { name: 'Jan', value: 230 },
    { name: 'Feb', value: 320 },
    { name: 'Mar', value: 460 },
    { name: 'Apr', value: 0 },
    { name: 'May', value: 0 },
    { name: 'Jun', value: 0 },
    { name: 'Jul', value: 0 },
    { name: 'Aug', value: 0 },
    { name: 'Sep', value: 0 },
    { name: 'Oct', value: 0 },
    { name: 'Nov', value: 0 },
    { name: 'Dec', value: 0 },
  ],
  servicePopularity: [
    { name: 'Haircut', value: 42 },
    { name: 'Pedicure', value: 25 },
    { name: 'Rebond', value: 25 },
    { name: 'Manicure', value: 8 },
  ]
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  // Auth
  login: async (email: string, password: string): Promise<User | null> => {
    if (USE_MOCK) {
      await delay(500);
      MOCK_USERS = getStorage('salon_users', DEFAULT_USERS);
      const user = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (user && user.status === 'Blocked') {
          throw new Error('Your account has been blocked.');
      }
      return user || null;
    }
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) return null;
    return res.json();
  },

  updateProfile: async (id: number | string, updates: Partial<User>): Promise<User> => {
      if(USE_MOCK) {
          await delay(500);
          MOCK_USERS = getStorage('salon_users', DEFAULT_USERS);
          const index = MOCK_USERS.findIndex(u => u.id === id);
          if(index !== -1) {
              MOCK_USERS[index] = { ...MOCK_USERS[index], ...updates };
              setStorage('salon_users', MOCK_USERS);
              return MOCK_USERS[index];
          }
      } else {
          const res = await fetch(`${API_URL}/users/${id}/profile`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updates)
          });
          return res.json();
      }
      return {} as User;
  },

  // Services
  getServices: async (): Promise<Service[]> => {
    if (USE_MOCK) {
      await delay(300);
      MOCK_SERVICES = getStorage('salon_services', DEFAULT_SERVICES);
      return [...MOCK_SERVICES];
    }
    const res = await fetch(`${API_URL}/services`);
    return res.json();
  },
  addService: async (service: Partial<Service>): Promise<Service> => {
    if (USE_MOCK) {
        await delay(500);
        const newService = { ...service, id: Date.now(), isActive: true } as Service;
        MOCK_SERVICES.push(newService);
        setStorage('salon_services', MOCK_SERVICES);
        return newService;
    }
    const res = await fetch(`${API_URL}/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(service)
    });
    return res.json();
  },
  deleteService: async (id: number | string): Promise<void> => {
     if(USE_MOCK) {
        MOCK_SERVICES = MOCK_SERVICES.filter(s => s.id !== id);
        setStorage('salon_services', MOCK_SERVICES);
     } else {
        await fetch(`${API_URL}/services/${id}`, { method: 'DELETE' });
     }
  },
  updateService: async (id: number | string, updates: Partial<Service>): Promise<void> => {
    if(USE_MOCK) {
        const index = MOCK_SERVICES.findIndex(s => s.id === id);
        if(index !== -1) {
            MOCK_SERVICES[index] = { ...MOCK_SERVICES[index], ...updates };
            setStorage('salon_services', MOCK_SERVICES);
        }
    } else {
        await fetch(`${API_URL}/services/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });
    }
  },
  toggleServiceStatus: async (id: number | string): Promise<void> => {
      if(USE_MOCK) {
          MOCK_SERVICES = getStorage('salon_services', DEFAULT_SERVICES);
          const serviceIndex = MOCK_SERVICES.findIndex(s => s.id === id);
          if(serviceIndex !== -1) {
              MOCK_SERVICES[serviceIndex].isActive = !MOCK_SERVICES[serviceIndex].isActive;
              setStorage('salon_services', MOCK_SERVICES);
          }
      } else {
          // Backend handle logic or fetch/put
          const service = await (await fetch(`${API_URL}/services`)).json().then((data: Service[]) => data.find(s => s.id === id));
          if (service) {
             await fetch(`${API_URL}/services/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isActive: !service.isActive })
             });
          }
      }
  },

  // Staff
  getStaff: async (): Promise<StaffMember[]> => {
    if (USE_MOCK) {
      await delay(300);
      MOCK_STAFF = getStorage('salon_staff', DEFAULT_STAFF);
      return [...MOCK_STAFF];
    }
    const res = await fetch(`${API_URL}/staff`);
    return res.json();
  },
  addStaff: async (staff: Partial<StaffMember>): Promise<StaffMember> => {
    if(USE_MOCK) {
        const newStaff = { ...staff, id: Date.now(), specialties: staff.specialties || [], rating: 5.0, isActive: true } as StaffMember;
        MOCK_STAFF.push(newStaff);
        setStorage('salon_staff', MOCK_STAFF);
        return newStaff;
    }
    const res = await fetch(`${API_URL}/staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(staff)
    });
    return res.json();
  },
  updateStaff: async (id: number | string, updates: Partial<StaffMember>): Promise<void> => {
    if(USE_MOCK) {
        const index = MOCK_STAFF.findIndex(s => s.id === id);
        if(index !== -1) {
            MOCK_STAFF[index] = { ...MOCK_STAFF[index], ...updates };
            setStorage('salon_staff', MOCK_STAFF);
        }
    } else {
        await fetch(`${API_URL}/staff/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });
    }
  },
  toggleStaffStatus: async (id: number | string): Promise<void> => {
    if(USE_MOCK) {
        MOCK_STAFF = getStorage('salon_staff', DEFAULT_STAFF);
        const staffIndex = MOCK_STAFF.findIndex(s => s.id === id);
        if(staffIndex !== -1) {
            MOCK_STAFF[staffIndex].isActive = !MOCK_STAFF[staffIndex].isActive;
            setStorage('salon_staff', MOCK_STAFF);
        }
    } else {
         const staff = await (await fetch(`${API_URL}/staff`)).json().then((data: StaffMember[]) => data.find(s => s.id === id));
          if (staff) {
             await fetch(`${API_URL}/staff/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isActive: !staff.isActive })
             });
          }
    }
  },
  
  // Availability
  getAvailability: async (staffId: number | string): Promise<Availability[]> => {
      if(USE_MOCK) {
          await delay(200);
          MOCK_AVAILABILITY = getStorage('salon_availability', DEFAULT_AVAILABILITY);
          return MOCK_AVAILABILITY.filter(a => a.staffId === staffId);
      }
      const res = await fetch(`${API_URL}/availability?staffId=${staffId}`);
      return res.json();
  },
  addAvailability: async (avail: Partial<Availability>): Promise<Availability> => {
      if(USE_MOCK) {
          await delay(300);
          const exists = MOCK_AVAILABILITY.some(a => 
            a.staffId === avail.staffId && 
            a.date === avail.date && 
            a.time === avail.time
          );
          if (exists) {
            return {} as Availability;
          }

          const newAvail = { ...avail, id: Date.now() } as Availability;
          MOCK_AVAILABILITY.push(newAvail);
          setStorage('salon_availability', MOCK_AVAILABILITY);
          return newAvail;
      }
      const res = await fetch(`${API_URL}/availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(avail)
      });
      return res.json();
  },
  updateAvailability: async (id: number | string, updates: Partial<Availability>): Promise<void> => {
      if(USE_MOCK) {
          const index = MOCK_AVAILABILITY.findIndex(a => a.id === id);
          if (index !== -1) {
              MOCK_AVAILABILITY[index] = { ...MOCK_AVAILABILITY[index], ...updates };
              setStorage('salon_availability', MOCK_AVAILABILITY);
          }
      } else {
          await fetch(`${API_URL}/availability/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });
      }
  },
  deleteAvailability: async (id: number | string): Promise<void> => {
      if(USE_MOCK) {
          MOCK_AVAILABILITY = MOCK_AVAILABILITY.filter(a => a.id !== id);
          setStorage('salon_availability', MOCK_AVAILABILITY);
      } else {
          await fetch(`${API_URL}/availability/${id}`, { method: 'DELETE' });
      }
  },

  // Clients (Users)
  getClients: async (): Promise<User[]> => {
     if(USE_MOCK) {
         await delay(300);
         MOCK_USERS = getStorage('salon_users', DEFAULT_USERS);
         return MOCK_USERS.filter(u => u.role === Role.CLIENT);
     }
     const res = await fetch(`${API_URL}/clients`);
     return res.json();
  },
  updateUserStatus: async (id: number | string, status: 'Active' | 'Blocked'): Promise<void> => {
      if(USE_MOCK) {
          MOCK_USERS = getStorage('salon_users', DEFAULT_USERS);
          const userIndex = MOCK_USERS.findIndex(u => u.id === id);
          if (userIndex !== -1) {
              MOCK_USERS[userIndex] = { ...MOCK_USERS[userIndex], status };
              setStorage('salon_users', MOCK_USERS);
          }
      } else {
          await fetch(`${API_URL}/users/${id}/status`, {
             method: 'PUT',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ status })
          });
      }
  },

  // Appointments
  getAppointments: async (userId?: number | string, role?: string): Promise<Appointment[]> => {
    if (USE_MOCK) {
      await delay(300);
      MOCK_APPOINTMENTS = getStorage('salon_appointments', DEFAULT_APPOINTMENTS);
      if (!userId) return [...MOCK_APPOINTMENTS];
      if (role === 'client') return MOCK_APPOINTMENTS.filter(a => a.clientId === userId);
      if (role === 'staff') return MOCK_APPOINTMENTS.filter(a => a.staffId === userId);
      return [...MOCK_APPOINTMENTS];
    }
    const res = await fetch(`${API_URL}/appointments?userId=${userId}&role=${role}`);
    return res.json();
  },

  createAppointment: async (appointment: Partial<Appointment>): Promise<Appointment> => {
    if (USE_MOCK) {
      MOCK_USERS = getStorage('salon_users', DEFAULT_USERS);
      MOCK_STAFF = getStorage('salon_staff', DEFAULT_STAFF);
      
      const user = MOCK_USERS.find(u => u.id === appointment.clientId);
      if(user && user.status === 'Blocked') {
          throw new Error("Your account is currently blocked. Please contact support.");
      }

      await delay(800);

      let assignedStaffId = appointment.staffId;
      if (!assignedStaffId && appointment.serviceId) {
          const qualifiedStaff = MOCK_STAFF.filter(s => 
              s.isActive && s.specialties.includes(appointment.serviceId!)
          );
          if (qualifiedStaff.length > 0) {
              assignedStaffId = qualifiedStaff[Math.floor(Math.random() * qualifiedStaff.length)].id;
          } else {
              const activeStaff = MOCK_STAFF.filter(s => s.isActive);
              if (activeStaff.length > 0) assignedStaffId = activeStaff[0].id;
          }
      }

      const newApt = {
        ...appointment,
        staffId: assignedStaffId || 2, 
        id: Math.floor(Math.random() * 10000),
        status: AppointmentStatus.PENDING
      } as Appointment;
      
      MOCK_APPOINTMENTS.push(newApt);
      setStorage('salon_appointments', MOCK_APPOINTMENTS);

      if (newApt.staffId) {
          const client = MOCK_USERS.find(u => u.id === newApt.clientId);
          const newNotif: Notification = {
              id: Date.now(),
              userId: newApt.staffId,
              type: 'booking',
              message: `You have a new booking from ${client?.name || 'Client'}.`,
              date: new Date().toLocaleString(),
              isRead: false
          };
          MOCK_NOTIFICATIONS.unshift(newNotif);
          setStorage('salon_notifications', MOCK_NOTIFICATIONS);
      }

      return newApt;
    }
    const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointment)
    });
    return res.json();
  },
  
  updateAppointmentStatus: async (id: number | string, status: AppointmentStatus): Promise<void> => {
      if(USE_MOCK) {
          const apt = MOCK_APPOINTMENTS.find(a => a.id === id);
          if(apt) {
              apt.status = status;
              setStorage('salon_appointments', MOCK_APPOINTMENTS);
              
              if (status === AppointmentStatus.CANCELLED || status === AppointmentStatus.REJECTED) {
                  const newNotif: Notification = {
                      id: Date.now(),
                      userId: apt.staffId as number, // Assume number for mock
                      type: 'cancellation',
                      message: `Booking #${apt.id} was ${status.toLowerCase()}.`,
                      date: new Date().toLocaleString(),
                      isRead: false
                  };
                  MOCK_NOTIFICATIONS.unshift(newNotif);
                  setStorage('salon_notifications', MOCK_NOTIFICATIONS);
              }
          }
      } else {
          await fetch(`${API_URL}/appointments/${id}`, {
             method: 'PUT',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ status })
          });
      }
  },
  
  addReview: async (appointmentId: number | string, review: Review): Promise<void> => {
      if(USE_MOCK) {
          const apt = MOCK_APPOINTMENTS.find(a => a.id === appointmentId);
          if(apt) {
              apt.review = review;
              setStorage('salon_appointments', MOCK_APPOINTMENTS);
          }
      } else {
          await fetch(`${API_URL}/appointments/${appointmentId}`, {
             method: 'PUT',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ review })
          });
      }
  },

  // Notifications
  getNotifications: async (userId: number | string): Promise<Notification[]> => {
      if (USE_MOCK) {
          await delay(200);
          MOCK_NOTIFICATIONS = getStorage('salon_notifications', DEFAULT_NOTIFICATIONS);
          return MOCK_NOTIFICATIONS.filter(n => n.userId === userId).sort((a,b) => Number(b.id) - Number(a.id));
      }
      const res = await fetch(`${API_URL}/notifications?userId=${userId}`);
      return res.json();
  },
  markNotificationAsRead: async (id: number | string): Promise<void> => {
      if (USE_MOCK) {
          const notif = MOCK_NOTIFICATIONS.find(n => n.id === id);
          if (notif) {
              notif.isRead = true;
              setStorage('salon_notifications', MOCK_NOTIFICATIONS);
          }
      } else {
          await fetch(`${API_URL}/notifications/${id}/read`, { method: 'PUT' });
      }
  },
  markAllNotificationsAsRead: async (userId: number | string): Promise<void> => {
      if (USE_MOCK) {
          MOCK_NOTIFICATIONS.forEach(n => {
              if(n.userId === userId) n.isRead = true;
          });
          setStorage('salon_notifications', MOCK_NOTIFICATIONS);
      }
  },

  getAnalytics: async (): Promise<AnalyticsData> => {
    if (USE_MOCK) {
      await delay(500);
      return MOCK_ANALYTICS;
    }
    const res = await fetch(`${API_URL}/analytics`);
    return res.json();
  },
};

export const TIME_SLOTS = [
  '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'
];