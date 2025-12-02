
import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Card, StatCard, Button, Badge, Input, Select, Modal, downloadCSV } from '../components/UI';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  Users, DollarSign, Calendar, Scissors, Plus, Edit, 
  UserCheck, TrendingDown, Download, Calendar as CalendarIcon, ChevronDown,
  Search, Power, Lock, Unlock, Mail, Save, Image as ImageIcon, Check, Eye, EyeOff, BookOpen, UploadCloud, X, Star, Sparkles, Trash2
} from 'lucide-react';
import { api } from '../services/api';
import { AppointmentStatus, AnalyticsData, Service, Appointment, User, StaffMember } from '../types';

interface AdminDashboardProps {
    user: User;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Data States
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [clients, setClients] = useState<User[]>([]);

  // Overview Filters
  const [timePeriod, setTimePeriod] = useState('Yearly');
  const [referenceDate, setReferenceDate] = useState(new Date().toISOString().split('T')[0]);
  const [detailedReportStatus, setDetailedReportStatus] = useState('All Statuses');
  const [filteredStats, setFilteredStats] = useState({ revenue: 0, bookings: 0, completed: 0, cancelled: 0 });

  // Search & Filter States
  const [serviceSearchQuery, setServiceSearchQuery] = useState('');
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState('All Categories');
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [clientSearchQuery, setClientSearchQuery] = useState('');

  // Booking Filters
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('All Statuses');
  const [bookingTimePeriod, setBookingTimePeriod] = useState('All Time'); 

  // Service Modal States (Add/Edit)
  const [isServiceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<number | string | null>(null);
  const [serviceForm, setServiceForm] = useState({ name: '', category: 'Haircut', price: '', duration: '', image: '', description: '' });
  const serviceFileInputRef = useRef<HTMLInputElement>(null);

  // Staff Modal States
  const [isStaffModalOpen, setStaffModalOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<number | string | null>(null);
  const [staffForm, setStaffForm] = useState({ name: '', email: '', specialties: [] as (number|string)[], image: '' });
  const [specialtyInput, setSpecialtyInput] = useState('');
  const staffFileInputRef = useRef<HTMLInputElement>(null);

  // Specialty Manager Modal States
  const [isManageSpecialtiesOpen, setManageSpecialtiesOpen] = useState(false);
  const [specialtyManagerData, setSpecialtyManagerData] = useState<{id: number | string | null, name: string, staffIds: (number|string)[]}>({ id: null, name: '', staffIds: [] });
  const [specialtyManagerSearch, setSpecialtyManagerSearch] = useState('');

  // Profile State
  const [adminProfile, setAdminProfile] = useState({
      name: user.name,
      email: user.email,
      avatar: user.avatar || '', 
  });
  const [showPassword, setShowPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/services')) setActiveTab('services');
    else if (path.includes('/staff')) setActiveTab('staff');
    else if (path.includes('/clients')) setActiveTab('clients');
    else if (path.includes('/bookings')) setActiveTab('bookings');
    else if (path.includes('/profile')) setActiveTab('profile');
    else setActiveTab('overview');
  }, [location]);

  const loadAdminData = async () => {
    try {
      const [anaData, aptData, sData, staffData, clientData] = await Promise.all([
         api.getAnalytics(),
         api.getAppointments(),
         api.getServices(),
         api.getStaff(),
         api.getClients()
      ]);
      setAnalytics(anaData);
      setAppointments(aptData);
      setServices(sData);
      setStaff(staffData);
      setClients(clientData);
    } catch (e) {
      console.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [activeTab]);

  useEffect(() => {
      if (appointments.length === 0) return;
      const refDate = new Date(referenceDate);
      const filtered = appointments.filter(apt => {
          const aptDate = new Date(apt.date);
          if (timePeriod === 'Weekly') {
              const oneWeekAgo = new Date(refDate);
              oneWeekAgo.setDate(refDate.getDate() - 7);
              return aptDate <= refDate && aptDate >= oneWeekAgo;
          }
          if (timePeriod === 'Monthly') {
              return aptDate.getMonth() === refDate.getMonth() && aptDate.getFullYear() === refDate.getFullYear();
          }
          if (timePeriod === 'Yearly') {
              return aptDate.getFullYear() === refDate.getFullYear();
          }
          return true;
      });

      const revenue = filtered.filter(a => a.status === AppointmentStatus.COMPLETED).reduce((sum, a) => sum + a.price, 0);
      const completed = filtered.filter(a => a.status === AppointmentStatus.COMPLETED).length;
      const cancelled = filtered.filter(a => a.status === AppointmentStatus.CANCELLED).length;
      const total = filtered.length;

      setFilteredStats({ revenue, bookings: total, completed, cancelled });

  }, [appointments, timePeriod, referenceDate]);


  // --- Handlers ---

  const handleToggleService = async (id: number | string) => {
     const service = services.find(s => s.id === id);
     if (!service) return;

     const action = service.isActive ? "Deactivate" : "Activate";
     const confirmMessage = service.isActive 
        ? `Are you sure you want to DEACTIVATE "${service.name}"?\n\nIt will be hidden from the Client booking page.`
        : `Are you sure you want to ACTIVATE "${service.name}"?\n\nIt will become available for booking immediately.`;

     if (window.confirm(confirmMessage)) {
         await api.toggleServiceStatus(id);
         await loadAdminData();
     }
  };
  
  const handleToggleStaff = async (id: number | string) => {
     await api.toggleStaffStatus(id);
     loadAdminData();
  };

  const handleToggleClientStatus = async (id: number | string, currentStatus: string | undefined) => {
      const status = currentStatus || 'Active';
      const newStatus: 'Active' | 'Blocked' = status === 'Blocked' ? 'Active' : 'Blocked';
      const action = newStatus === 'Blocked' ? 'BLOCK' : 'UNBLOCK';
      const confirmMessage = newStatus === 'Blocked' 
        ? `Are you sure you want to BLOCK this user?\n\nThey will be unable to log in or make new appointments.`
        : `Are you sure you want to UNBLOCK this user?`;
      
      if(window.confirm(confirmMessage)) {
          try {
            await api.updateUserStatus(id, newStatus);
            await loadAdminData(); 
          } catch (error) {
            console.error("Error updating user status", error);
            alert("Failed to update user status.");
          }
      }
  };

  // --- Service Handlers ---

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<any>>) => {
      const file = event.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setter((prev: any) => ({ ...prev, image: reader.result as string }));
          };
          reader.readAsDataURL(file);
      }
  };

  const openServiceModal = (service?: Service) => {
      if (service) {
          setEditingServiceId(service.id);
          setServiceForm({
              name: service.name,
              category: service.category,
              price: service.price.toString(),
              duration: service.duration.toString(),
              image: service.image,
              description: service.description || ''
          });
      } else {
          setEditingServiceId(null);
          setServiceForm({ name: '', category: 'Haircut', price: '', duration: '', image: '', description: '' });
      }
      setServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
     e.preventDefault();
     const serviceData = {
         name: serviceForm.name,
         category: serviceForm.category as any,
         price: Number(serviceForm.price),
         duration: Number(serviceForm.duration),
         image: serviceForm.image || 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=300&q=80',
         description: serviceForm.description
     };

     if (editingServiceId) {
         await api.updateService(editingServiceId, serviceData);
     } else {
         await api.addService(serviceData);
     }
     
     setServiceModalOpen(false);
     loadAdminData();
  };

  // --- Staff Handlers ---

  const openStaffModal = (staffMember?: StaffMember) => {
      if (staffMember) {
          setEditingStaffId(staffMember.id);
          setStaffForm({
              name: staffMember.name,
              email: staffMember.email || '',
              specialties: staffMember.specialties,
              image: staffMember.image
          });
      } else {
          setEditingStaffId(null);
          setStaffForm({ name: '', email: '', specialties: [], image: '' });
      }
      setStaffModalOpen(true);
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
      e.preventDefault();
      const staffData = {
          name: staffForm.name,
          email: staffForm.email,
          image: staffForm.image || 'https://ui-avatars.com/api/?name=' + staffForm.name,
          specialties: staffForm.specialties
      };

      if (editingStaffId) {
          await api.updateStaff(editingStaffId, staffData);
      } else {
          await api.addStaff(staffData);
      }

      setStaffModalOpen(false);
      setStaffForm({ name: '', email: '', specialties: [], image: '' });
      setSpecialtyInput('');
      loadAdminData();
  };

  const toggleStaffSpecialty = (id: number | string) => {
      setStaffForm(prev => {
          const exists = prev.specialties.includes(id);
          if (exists) return { ...prev, specialties: prev.specialties.filter(s => s !== id) };
          return { ...prev, specialties: [...prev.specialties, id] };
      });
  };

  const handleAddSpecialtyFromInput = async () => {
      if (!specialtyInput.trim()) return;
      
      const exactMatch = services.find(s => s.name.toLowerCase() === specialtyInput.toLowerCase());
      
      if (exactMatch) {
          if (!staffForm.specialties.includes(exactMatch.id)) {
              toggleStaffSpecialty(exactMatch.id);
              setSpecialtyInput('');
          } else {
              setSpecialtyInput('');
          }
          return;
      }

      if (window.confirm(`Specialty "${specialtyInput}" does not exist. Create it as a new Service?`)) {
          const newService = await api.addService({
              name: specialtyInput,
              category: 'Treatment', 
              price: 0,
              duration: 30,
              description: 'Auto-created specialty.',
              image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=300&q=80'
          });
          setServices(prev => [...prev, newService]);
          toggleStaffSpecialty(newService.id);
          setSpecialtyInput('');
      }
  };

  // --- Specialty Manager Handlers ---

  const openSpecialtyManager = () => {
      setSpecialtyManagerData({ id: null, name: '', staffIds: [] });
      setSpecialtyManagerSearch('');
      setManageSpecialtiesOpen(true);
  };

  const handleSelectSpecialtyToEdit = (service: Service) => {
      const associatedStaff = staff.filter(s => s.specialties.includes(service.id)).map(s => s.id);
      setSpecialtyManagerData({ id: service.id, name: service.name, staffIds: associatedStaff });
  };

  const handleToggleStaffForSpecialty = (staffId: number | string) => {
      setSpecialtyManagerData(prev => {
          const exists = prev.staffIds.includes(staffId);
          if (exists) return { ...prev, staffIds: prev.staffIds.filter(id => id !== staffId) };
          return { ...prev, staffIds: [...prev.staffIds, staffId] };
      });
  };

  const handleSaveSpecialtyManager = async () => {
      if (!specialtyManagerData.name) return alert("Please enter a specialty name");

      let sId = specialtyManagerData.id;
      
      if (sId) {
          await api.updateService(sId, { name: specialtyManagerData.name });
      } else {
          const newService = await api.addService({
              name: specialtyManagerData.name,
              category: 'Treatment',
              price: 0,
              duration: 30, 
              image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=300&q=80',
              description: 'Created via Specialty Manager'
          });
          sId = newService.id;
      }

      const updatePromises = staff.map(async (s) => {
          const shouldHave = specialtyManagerData.staffIds.includes(s.id);
          const currentlyHas = s.specialties.includes(sId!);
          
          if (shouldHave && !currentlyHas) {
              await api.updateStaff(s.id, { specialties: [...s.specialties, sId!] });
          } else if (!shouldHave && currentlyHas) {
              await api.updateStaff(s.id, { specialties: s.specialties.filter(id => id !== sId) });
          }
      });

      await Promise.all(updatePromises);
      
      loadAdminData();
      setSpecialtyManagerData({ id: null, name: '', staffIds: [] });
      alert("Specialty saved and staff list updated!");
  };

  // --- Profile Handler ---
  const handleProfileImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setAdminProfile(prev => ({ ...prev, avatar: reader.result as string }));
        };
        reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          const updatedUser = await api.updateProfile(user.id, {
              name: adminProfile.name,
              avatar: adminProfile.avatar,
          });
          
          // Update Local Storage for the session
          localStorage.setItem('salon_user', JSON.stringify(updatedUser));
          
          alert("Profile updated successfully!");
          // Optionally reload to reflect in sidebar, though direct state manipulation in App.tsx would be better
          window.location.reload(); 
      } catch (error) {
          alert("Failed to update profile.");
      }
  };

  // --- Renderers ---

  const renderOverview = () => {
    const filteredReport = appointments
        .filter(a => detailedReportStatus === 'All Statuses' || a.status === detailedReportStatus)
        .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5);

    return (
      <div className="space-y-8 animate-fade-in max-w-7xl mx-auto pt-8 pb-12">
        {/* Header & Filters */}
        <div className="flex flex-col xl:flex-row gap-6 justify-between items-end xl:items-center bg-white/80 backdrop-blur-md p-8 rounded-[2rem] border border-white shadow-sm">
           <div>
               <h1 className="text-3xl font-black text-gray-900 tracking-tighter">Admin Dashboard</h1>
               <p className="text-gray-500 mt-2 font-medium">Real-time salon performance metrics</p>
           </div>
           <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto items-center">
              <div className="flex gap-4">
                 <Select 
                    options={[{value: 'Yearly', label: 'Yearly'}, {value: 'Monthly', label: 'Monthly'}, {value: 'Weekly', label: 'Weekly'}]} 
                    value={timePeriod}
                    onChange={(e) => setTimePeriod(e.target.value)}
                    className="w-36 bg-white border-0 shadow-sm"
                 />
                 <input 
                    type="date" 
                    className="bg-white border-0 text-gray-900 py-3 px-4 rounded-xl focus:outline-brand-pink text-sm font-medium shadow-sm ring-1 ring-gray-100" 
                    value={referenceDate}
                    onChange={(e) => setReferenceDate(e.target.value)}
                 />
              </div>
              <Button variant="primary" icon={Download} onClick={() => downloadCSV(appointments, 'admin-overview-data')} className="shadow-lg shadow-pink-200 rounded-xl px-6">Export Report</Button>
           </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title={`Revenue (${timePeriod})`} value={`₱${filteredStats.revenue.toLocaleString()}.00`} icon={DollarSign} color="bg-green-500" />
          <StatCard title="Total Bookings" value={filteredStats.bookings} icon={Calendar} color="bg-blue-500" />
          <StatCard title="Completed" value={filteredStats.completed} icon={UserCheck} color="bg-pink-500" />
          <StatCard title="Cancelled" value={filteredStats.cancelled} icon={TrendingDown} color="bg-red-500" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card title="Revenue Trend" action={<Badge color="green">Total: ₱{(analytics?.totalRevenue || 0).toLocaleString()}</Badge>} className="shadow-lg shadow-gray-200/50 rounded-[2.5rem] p-4 border-white">
            <div className="h-80 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.revenue || []} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ED46DA" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ED46DA" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" vertical={false} />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px -10px rgba(237,70,218,0.3)' }} 
                    itemStyle={{ color: '#ED46DA', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#ED46DA" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card title="Service Popularity" className="shadow-lg shadow-gray-200/50 rounded-[2.5rem] p-4 border-white">
            <div className="h-80 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={analytics?.servicePopularity || []} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={4} dataKey="value" cornerRadius={6}>
                    {(analytics?.servicePopularity || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#ED46DA', '#FFBB28', '#00C49F', '#FF8042', '#8884d8'][index % 5]} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ marginRight: '20px' }} formatter={(value, entry: any) => <span className="text-sm text-gray-600 font-medium ml-2">{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Recent Transactions Table */}
        <Card title="Detailed Report" className="shadow-xl shadow-gray-200/50 border-0 rounded-[2.5rem] overflow-hidden" action={
             <div className="relative">
                 <select 
                    className="text-sm border-0 rounded-lg px-4 py-2 focus:outline-brand-pink bg-gray-50 font-medium text-gray-600"
                    value={detailedReportStatus}
                    onChange={(e) => setDetailedReportStatus(e.target.value)}
                 >
                    <option>All Statuses</option>
                    {Object.values(AppointmentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                 </select>
             </div>
          }>
            <div className="overflow-x-auto p-4">
              <table className="w-full text-left border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <th className="py-4 pl-6">Client</th>
                    <th className="py-4">Service</th>
                    <th className="py-4">Staff</th>
                    <th className="py-4">Date/Time</th>
                    <th className="py-4">Price</th>
                    <th className="py-4 pr-6 rounded-tr-lg">Status</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {filteredReport.map((apt) => {
                    const service = services.find(s => s.id === apt.serviceId);
                    const staffMember = staff.find(s => s.id === apt.staffId);
                    const client = clients.find(c => c.id === apt.clientId) || { name: 'Walk-in' };
                    return (
                      <tr key={apt.id} className="bg-gray-50/50 hover:bg-white transition-all shadow-sm hover:shadow-md rounded-2xl group">
                        <td className="py-6 pl-6 font-bold text-gray-800 rounded-l-2xl">{client.name}</td>
                        <td className="py-6 text-gray-600 font-medium">{service?.name}</td>
                        <td className="py-6 text-gray-500">{staffMember?.name || 'Unassigned'}</td>
                        <td className="py-6 text-gray-500 font-mono text-xs">{apt.date} • {apt.time}</td>
                        <td className="py-6 font-bold text-gray-800">₱{apt.price}</td>
                        <td className="py-6 pr-6 rounded-r-2xl"><Badge color={apt.status === 'Confirmed' ? 'green' : apt.status === 'Cancelled' ? 'red' : 'yellow'}>{apt.status}</Badge></td>
                      </tr>
                    );
                  })}
                  {filteredReport.length === 0 && (
                      <tr><td colSpan={6} className="py-12 text-center text-gray-400">No appointments found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
        </Card>
      </div>
    );
  };

  const renderServices = () => {
    const filteredServices = services.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(serviceSearchQuery.toLowerCase());
        const matchesCategory = serviceCategoryFilter === 'All Categories' || s.category === serviceCategoryFilter;
        return matchesSearch && matchesCategory;
    });

    const categories = [
        'All Categories', 'Haircut', 'Rebond', 'Rebond with Brazilian', 'Keratin Wax', 
        'Brazilian Botox', 'Highlights', 'Eyelash Extension', 'Manicure/Pedicure', 'Treatment'
    ];

    return (
        <div className="space-y-8 animate-fade-in max-w-7xl mx-auto pt-8 pb-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Services Catalog</h2>
                <p className="text-gray-500 mt-1 font-medium">Manage offerings and pricing</p>
            </div>
            <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto items-center">
                <div className="w-full md:w-48">
                    <Select 
                        options={categories.map(c => ({ value: c, label: c }))} 
                        value={serviceCategoryFilter}
                        onChange={(e) => setServiceCategoryFilter(e.target.value)}
                        className="bg-gray-50 border-0 shadow-inner rounded-2xl"
                    />
                </div>
                <div className="relative flex-1 md:flex-none w-full md:w-auto">
                    <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
                    <input 
                        type="text"
                        placeholder="Search services..." 
                        className="pl-12 pr-4 py-3 border-0 rounded-2xl focus:ring-2 focus:ring-brand-pink w-full md:w-64 bg-gray-50 text-gray-900 shadow-inner" 
                        value={serviceSearchQuery}
                        onChange={(e) => setServiceSearchQuery(e.target.value)}
                    />
                </div>
                <Button icon={Plus} onClick={() => openServiceModal()} className="shadow-lg shadow-pink-100 rounded-2xl px-6 w-full md:w-auto">Add Service</Button>
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.map(service => (
                <Card key={service.id} className={`h-full flex flex-col group hover:shadow-[0_20px_40px_-15px_rgba(237,70,218,0.2)] transition-all duration-300 border-t-4 rounded-[2.5rem] ${service.isActive ? 'border-t-brand-pink' : 'border-t-gray-300 bg-gray-50/80 opacity-80'}`} noPadding>
                    <div className="p-8 flex flex-col h-full">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <span className="text-xs font-bold uppercase text-gray-400 tracking-wider mb-2 block">{service.category}</span>
                                <h3 className="font-bold text-xl text-gray-900 leading-tight line-clamp-1">{service.name}</h3>
                            </div>
                            <Badge color={service.isActive ? "green" : "gray"}>{service.isActive ? "Active" : "Inactive"}</Badge>
                        </div>
                        
                        <div className="w-full h-40 rounded-2xl overflow-hidden mb-6 shadow-sm shrink-0 bg-gray-100">
                             <img src={service.image} alt={service.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
                        </div>

                        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100 border-dashed">
                            <div className="text-4xl font-bold text-gray-800 tracking-tight">₱{service.price}</div>
                            <div className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg uppercase">{service.duration} mins</div>
                        </div>
                        
                        <div className="flex-1 min-h-[60px]">
                            {service.description && <p className="text-sm text-gray-500 mb-6 line-clamp-3 leading-relaxed">{service.description}</p>}
                        </div>
                        
                        <div className="flex gap-3 mt-auto pt-4">
                            <Button variant="outline" onClick={() => openServiceModal(service)} className="flex-1 text-sm border-gray-200 hover:border-brand-pink hover:text-brand-pink transition-colors py-2.5 rounded-xl" icon={Edit}>Edit</Button>
                            <Button 
                                variant={service.isActive ? "danger" : "primary"} 
                                className={`w-14 flex justify-center rounded-xl ${!service.isActive && 'bg-green-600 hover:bg-green-700'}`} 
                                icon={Power} 
                                onClick={() => handleToggleService(service.id)} 
                                title={service.isActive ? "Deactivate" : "Activate"}
                            />
                        </div>
                    </div>
                </Card>
            ))}
            {filteredServices.length === 0 && (
                <div className="col-span-full text-center py-20 text-gray-400">
                    <Scissors size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">No services found matching criteria.</p>
                </div>
            )}
        </div>

        {/* Add/Edit Service Modal */}
        <Modal isOpen={isServiceModalOpen} onClose={() => setServiceModalOpen(false)} title={editingServiceId ? "Edit Service" : "Add New Service / Specialty"}>
            <form onSubmit={handleSaveService} className="space-y-6">
                <Input label="Service Name" placeholder="e.g. Royal Hair Treatment" value={serviceForm.name} onChange={e => setServiceForm({...serviceForm, name: e.target.value})} required />
                <div className="grid grid-cols-2 gap-6">
                    <Select 
                        label="Category" 
                        options={[
                            {value:'Haircut', label:'Haircut'}, 
                            {value:'Rebond', label:'Rebond'}, 
                            {value:'Rebond with Brazilian', label:'Rebond with Brazilian'}, 
                            {value:'Keratin Wax', label:'Keratin Wax'},
                            {value:'Brazilian Botox', label:'Brazilian Botox'},
                            {value:'Highlights', label:'Highlights'},
                            {value:'Eyelash Extension', label:'Eyelash Extension'},
                            {value:'Manicure/Pedicure', label:'Manicure/Pedicure'},
                            {value:'Treatment', label:'Treatment'}
                        ]} 
                        value={serviceForm.category} 
                        onChange={e => setServiceForm({...serviceForm, category: e.target.value})} 
                    />
                    <Input label="Price (₱)" type="number" placeholder="0.00" value={serviceForm.price} onChange={e => setServiceForm({...serviceForm, price: e.target.value})} required />
                </div>
                <Input label="Duration (minutes)" type="number" placeholder="60" value={serviceForm.duration} onChange={e => setServiceForm({...serviceForm, duration: e.target.value})} required />
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Post Content)</label>
                    <textarea 
                    className="w-full px-4 py-3 rounded-xl border bg-gray-50 border-gray-200 text-gray-900 focus:ring-2 focus:ring-brand-pink/20 focus:border-brand-pink focus:outline-none transition-all" 
                    rows={3} 
                    value={serviceForm.description}
                    onChange={e => setServiceForm({...serviceForm, description: e.target.value})}
                    ></textarea>
                </div>
                <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">Cover Image</label>
                    <div 
                        onClick={() => serviceFileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-brand-pink transition-all"
                    >
                        <input type="file" ref={serviceFileInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, setServiceForm)} />
                        {serviceForm.image ? (
                             <img src={serviceForm.image} alt="Preview" className="h-32 object-cover rounded-lg shadow-md" />
                        ) : (
                             <div className="text-center text-gray-400">
                                 <UploadCloud size={32} className="mx-auto mb-2" />
                                 <span className="text-xs">Click to upload image</span>
                             </div>
                        )}
                    </div>
                </div>
                <div className="flex justify-end pt-6 gap-4 border-t border-gray-50">
                    <Button type="button" variant="ghost" onClick={() => setServiceModalOpen(false)}>Cancel</Button>
                    <Button type="submit" className="px-8 shadow-lg shadow-pink-200 rounded-xl">{editingServiceId ? "Save Changes" : "Create Service"}</Button>
                </div>
            </form>
        </Modal>
        </div>
    );
  };

  const renderStaff = () => {
    const filteredStaff = staff.filter(s => s.name.toLowerCase().includes(staffSearchQuery.toLowerCase()));
    const filteredServicesForModal = services.filter(s => s.name.toLowerCase().includes(specialtyInput.toLowerCase()));

    return (
        <div className="space-y-8 animate-fade-in max-w-7xl mx-auto pt-8 pb-12">
        <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Staff Directory</h2>
                <p className="text-gray-500 mt-1 font-medium">Manage team members</p>
            </div>
            <div className="flex gap-4">
                <div className="relative">
                    <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
                    <input placeholder="Search staff..." className="pl-12 pr-4 py-3 border-0 rounded-2xl focus:ring-2 focus:ring-brand-pink bg-gray-50 text-gray-900 w-64 shadow-inner" value={staffSearchQuery} onChange={(e) => setStaffSearchQuery(e.target.value)} />
                </div>
                <Button variant="secondary" icon={Sparkles} onClick={() => openSpecialtyManager()} className="shadow-md rounded-2xl px-6">Manage Specialties</Button>
                <Button icon={Plus} onClick={() => openStaffModal()} className="shadow-md rounded-2xl px-6">New Member</Button>
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredStaff.map(s => (
                <div key={s.id} className="bg-white rounded-[2.5rem] border border-white shadow-lg hover:shadow-[0_20px_40px_-10px_rgba(237,70,218,0.25)] transition-all duration-300 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-pink-50 to-purple-50"></div>
                    <div className="absolute top-4 right-4 z-10 flex gap-2">
                        <Button size="sm" variant="white" icon={Edit} className="w-10 h-10 p-0 flex items-center justify-center rounded-full shadow-md hover:scale-110 transition-transform text-gray-500 hover:text-brand-pink" onClick={() => openStaffModal(s)} />
                        <Button size="sm" variant="white" icon={Power} className={`w-10 h-10 p-0 flex items-center justify-center rounded-full shadow-md hover:scale-110 transition-transform ${s.isActive ? "text-green-500" : "text-gray-400"}`} onClick={() => handleToggleStaff(s.id)} />
                    </div>
                    <div className="pt-12 px-8 pb-8 text-center relative z-0">
                        <div className="w-28 h-28 mx-auto bg-white p-1.5 rounded-full shadow-xl mb-6 relative">
                            <div className={`w-full h-full rounded-full flex items-center justify-center text-white text-3xl font-bold overflow-hidden ${String(s.id).charCodeAt(0) % 2 === 0 ? 'bg-indigo-500' : 'bg-brand-pink'}`}>
                                {s.image.includes('http') || s.image.includes('data:image') ? <img src={s.image} className="w-full h-full object-cover" alt={s.name} /> : s.name.charAt(0)}
                            </div>
                            <div className={`absolute bottom-1 right-1 w-6 h-6 border-4 border-white rounded-full ${s.isActive ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                        </div>
                        <h3 className="font-bold text-xl text-gray-900 mb-1">{s.name}</h3>
                        <div className="flex justify-center flex-wrap gap-2 mt-4 min-h-[30px]">
                            {s.specialties.slice(0, 3).map(sid => {
                                const serviceName = services.find(serv => serv.id === sid)?.name.split(' ')[0];
                                return serviceName ? <span key={sid} className="px-3 py-1 bg-gray-50 text-gray-600 text-[10px] uppercase font-bold rounded-lg border border-gray-100">{serviceName}</span> : null;
                            })}
                        </div>
                        <div className="mt-8 pt-6 border-t border-gray-50 flex justify-between items-center text-xs text-gray-400 font-medium">
                           <span>ID: {String(s.id).slice(-4)}</span>
                           <span className="flex items-center gap-1 text-yellow-500 bg-yellow-50 px-2 py-1 rounded-md"><Check size={12}/> {s.rating.toFixed(1)}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
        
        {/* Add/Edit Staff Modal */}
        <Modal isOpen={isStaffModalOpen} onClose={() => setStaffModalOpen(false)} title={editingStaffId ? "Edit Team Member" : "Add New Team Member"}>
            <form onSubmit={handleSaveStaff} className="space-y-6">
                <Input label="Full Name" placeholder="e.g. Sarah Jones" value={staffForm.name} onChange={e => setStaffForm({...staffForm, name: e.target.value})} required />
                <Input label="Email Address" type="email" placeholder="sarah@salon.com" value={staffForm.email} onChange={e => setStaffForm({...staffForm, email: e.target.value})} required />
                
                <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">Profile Photo</label>
                    <div 
                        onClick={() => staffFileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-brand-pink transition-all"
                    >
                        <input type="file" ref={staffFileInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, setStaffForm)} />
                        {staffForm.image ? (
                             <img src={staffForm.image} alt="Preview" className="w-24 h-24 rounded-full object-cover shadow-md" />
                        ) : (
                             <div className="text-center text-gray-400">
                                 <UploadCloud size={32} className="mx-auto mb-2" />
                                 <span className="text-xs">Upload Photo</span>
                             </div>
                        )}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Specialties (Services)</label>
                    <div className="flex flex-wrap gap-2 mb-3 min-h-[30px]">
                        {staffForm.specialties.map(sId => {
                            const sName = services.find(s => s.id === sId)?.name;
                            return (
                                <span key={sId} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-brand-pink text-white shadow-sm">
                                    {sName}
                                    <button type="button" onClick={() => toggleStaffSpecialty(sId)} className="ml-1 hover:text-pink-200"><X size={12}/></button>
                                </span>
                            )
                        })}
                    </div>
                    <div className="flex gap-2 mb-3">
                        <div className="relative flex-1">
                             <Search className="absolute left-3 top-2.5 text-gray-400" size={16}/>
                             <input 
                                placeholder="Type to filter or create new..." 
                                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-brand-pink"
                                value={specialtyInput}
                                onChange={(e) => setSpecialtyInput(e.target.value)}
                             />
                        </div>
                        <Button type="button" onClick={handleAddSpecialtyFromInput} variant="secondary" size="sm" className="rounded-lg">Add</Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                        {filteredServicesForModal.map(s => (
                            <div 
                                key={s.id} 
                                onClick={() => toggleStaffSpecialty(s.id)}
                                className={`p-3 rounded-lg border text-sm font-bold cursor-pointer transition-all ${staffForm.specialties.includes(s.id) ? 'bg-brand-pink text-white border-brand-pink' : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-white'}`}
                            >
                                {s.name}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end pt-6 gap-4 border-t border-gray-50">
                    <Button type="button" variant="ghost" onClick={() => setStaffModalOpen(false)}>Cancel</Button>
                    <Button type="submit" className="px-8 shadow-lg shadow-pink-200 rounded-xl">{editingStaffId ? "Save Changes" : "Add Member"}</Button>
                </div>
            </form>
        </Modal>

        {/* Manage Specialties Modal */}
        <Modal isOpen={isManageSpecialtiesOpen} onClose={() => setManageSpecialtiesOpen(false)} title="Specialty Manager">
            <div className="flex flex-col md:flex-row gap-6 h-[500px]">
                {/* Left: List */}
                <div className="w-full md:w-1/3 border-r border-gray-100 pr-6 flex flex-col">
                    <div className="mb-4 relative">
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={16}/>
                        <input 
                            placeholder="Filter..." 
                            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-brand-pink bg-gray-50"
                            value={specialtyManagerSearch}
                            onChange={(e) => setSpecialtyManagerSearch(e.target.value)}
                        />
                    </div>
                    <Button 
                        onClick={() => setSpecialtyManagerData({ id: null, name: '', staffIds: [] })} 
                        className="w-full mb-4 rounded-xl border-2 border-dashed border-gray-200 text-gray-500 hover:text-brand-pink hover:border-brand-pink bg-transparent"
                        variant="ghost"
                    >
                        + Create New
                    </Button>
                    <div className="overflow-y-auto flex-1 space-y-2">
                        {services.filter(s => s.name.toLowerCase().includes(specialtyManagerSearch.toLowerCase())).map(s => (
                            <div 
                                key={s.id}
                                onClick={() => handleSelectSpecialtyToEdit(s)}
                                className={`p-3 rounded-xl cursor-pointer transition-all text-sm font-bold flex justify-between items-center ${specialtyManagerData.id === s.id ? 'bg-brand-pink text-white shadow-md' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                            >
                                {s.name}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Edit Form */}
                <div className="w-full md:w-2/3 flex flex-col">
                    <div className="mb-6">
                        <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wide">
                            {specialtyManagerData.id ? 'Edit Specialty' : 'New Specialty'}
                        </h4>
                        <Input 
                            label="Specialty Name" 
                            value={specialtyManagerData.name} 
                            onChange={(e) => setSpecialtyManagerData({...specialtyManagerData, name: e.target.value})}
                            placeholder="e.g. Colorist"
                        />
                    </div>
                    
                    <div className="flex-1 overflow-hidden flex flex-col">
                        <label className="block text-sm font-bold text-gray-700 mb-3">Assign to Staff</label>
                        <div className="flex-1 overflow-y-auto border border-gray-100 rounded-xl p-4 bg-gray-50/50">
                            <div className="grid grid-cols-1 gap-3">
                                {staff.map(s => (
                                    <div 
                                        key={s.id}
                                        onClick={() => handleToggleStaffForSpecialty(s.id)}
                                        className={`flex items-center p-3 rounded-lg cursor-pointer transition-all border ${specialtyManagerData.staffIds.includes(s.id) ? 'bg-white border-green-400 shadow-sm' : 'border-transparent hover:bg-white hover:border-gray-200'}`}
                                    >
                                        <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 transition-colors ${specialtyManagerData.staffIds.includes(s.id) ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'}`}>
                                            {specialtyManagerData.staffIds.includes(s.id) && <Check size={12} className="text-white"/>}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                                                {s.image ? <img src={s.image} className="w-full h-full object-cover" /> : null}
                                            </div>
                                            <span className={`text-sm font-bold ${specialtyManagerData.staffIds.includes(s.id) ? 'text-gray-900' : 'text-gray-500'}`}>{s.name}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <Button onClick={handleSaveSpecialtyManager} className="shadow-lg shadow-pink-200 rounded-xl px-8">
                            {specialtyManagerData.id ? 'Update & Sync' : 'Create & Assign'}
                        </Button>
                    </div>
                </div>
            </div>
        </Modal>
        </div>
    );
  };

  const renderClients = () => {
    const filteredClients = clients.filter(c => c.name.toLowerCase().includes(clientSearchQuery.toLowerCase()));

    return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto pt-8 pb-12">
      <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Client Database</h2>
            <p className="text-gray-500 mt-1 font-medium">View and manage customer accounts</p>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
            <input placeholder="Search clients..." className="pl-12 pr-4 py-3 border-0 rounded-2xl focus:ring-2 focus:ring-brand-pink w-80 bg-gray-50 text-gray-900 shadow-inner" value={clientSearchQuery} onChange={(e) => setClientSearchQuery(e.target.value)} />
          </div>
      </div>
      <Card className="p-0 overflow-hidden border-0 shadow-xl shadow-gray-200/50 rounded-[2.5rem]">
         <div className="p-4">
             <table className="w-full text-left border-separate border-spacing-y-2">
                <thead>
                <tr className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <th className="p-4 pl-8">Client Name</th>
                    <th className="p-4">Email Contact</th>
                    <th className="p-4">Account Status</th>
                    <th className="p-4 text-right pr-8">Actions</th>
                </tr>
                </thead>
                <tbody className="text-sm">
                {filteredClients.map(client => {
                    const isBlocked = client.status === 'Blocked';
                    return (
                        <tr key={client.id} className={`transition-all rounded-2xl group border-b border-transparent ${isBlocked ? 'bg-red-50/60 border border-red-100' : 'bg-gray-50/40 hover:bg-white hover:shadow-lg'}`}>
                            <td className="p-4 pl-8 rounded-l-2xl">
                                <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-md ${isBlocked ? 'bg-gray-400' : (String(client.id).charCodeAt(0) % 2 === 0 ? 'bg-blue-500' : 'bg-purple-500')}`}>{client.name.substring(0, 2).toUpperCase()}</div>
                                <span className={`font-bold ${isBlocked ? 'text-gray-500' : 'text-gray-800'}`}>{client.name}</span>
                                </div>
                            </td>
                            <td className="p-4 text-gray-600 font-medium">{client.email}</td>
                            <td className="p-4"><Badge color={isBlocked ? 'red' : 'green'}>{client.status || 'Active'}</Badge></td>
                            <td className="p-4 text-right pr-8 rounded-r-2xl">
                                {isBlocked ? (
                                    <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white border-none shadow-md shadow-green-200 rounded-xl" icon={Unlock} onClick={() => handleToggleClientStatus(client.id, client.status)}>Unblock</Button>
                                ) : (
                                    <Button size="sm" variant="white" className="border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 rounded-xl" icon={Lock} onClick={() => handleToggleClientStatus(client.id, client.status)}>Block</Button>
                                )}
                            </td>
                        </tr>
                    );
                })}
                </tbody>
             </table>
         </div>
      </Card>
    </div>
    );
  };

  const renderBookings = () => {
    const filteredAppointments = appointments.filter(apt => {
        const matchesDate = filterDate ? apt.date === filterDate : true;
        const matchesStatus = filterStatus !== 'All Statuses' ? apt.status === filterStatus : true;
        
        let matchesPeriod = true;
        const aptDate = new Date(apt.date);
        const now = new Date();
        
        if (bookingTimePeriod === 'Weekly') {
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(now.getDate() - 7);
            matchesPeriod = aptDate <= now && aptDate >= oneWeekAgo;
        } else if (bookingTimePeriod === 'Monthly') {
            matchesPeriod = aptDate.getMonth() === now.getMonth() && aptDate.getFullYear() === now.getFullYear();
        } else if (bookingTimePeriod === 'Yearly') {
             matchesPeriod = aptDate.getFullYear() === now.getFullYear();
        }

        return matchesDate && matchesStatus && matchesPeriod;
    });

    return (
     <div className="space-y-8 animate-fade-in max-w-7xl mx-auto pt-8 pb-12">
       <div className="flex flex-col gap-2 mb-2">
          <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Bookings Ledger</h2>
          <p className="text-gray-500 font-medium">Monitor all salon appointment flow</p>
       </div>
       
       <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 flex flex-wrap gap-6 items-end shadow-sm">
          <div className="flex flex-col gap-2 min-w-[150px]">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Period</label>
              <Select 
                 options={[{value: 'All Time', label: 'All Time'}, {value: 'Weekly', label: 'This Week'}, {value: 'Monthly', label: 'This Month'}, {value: 'Yearly', label: 'This Year'}]}
                 value={bookingTimePeriod}
                 onChange={(e) => setBookingTimePeriod(e.target.value)}
                 className="bg-gray-50 border-0 rounded-xl shadow-inner text-sm"
              />
          </div>
          <div className="flex flex-col gap-2"><label className="text-xs font-bold text-gray-400 uppercase ml-1">Specific Date</label><input type="date" className="border-0 bg-gray-50 text-gray-900 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-pink shadow-inner" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} /></div>
          <div className="flex flex-col gap-2 flex-1 min-w-[180px]"><label className="text-xs font-bold text-gray-400 uppercase ml-1">Status</label><select className="border-0 bg-gray-50 text-gray-900 rounded-xl px-4 py-2.5 text-sm w-full focus:ring-2 focus:ring-brand-pink shadow-inner" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}><option>All Statuses</option>{Object.values(AppointmentStatus).map(s => <option key={s} value={s}>{s}</option>)}</select></div>
          <Button variant="primary" icon={Download} onClick={() => downloadCSV(filteredAppointments, 'admin-bookings')} className="h-[42px] px-8 shadow-lg shadow-pink-200 rounded-xl font-bold">Export CSV</Button>
       </div>

       <Card className="p-0 overflow-hidden shadow-xl shadow-gray-200/50 border-0 rounded-[2.5rem]">
          <div className="p-4">
              <table className="w-full text-left border-separate border-spacing-y-2">
                <thead>
                    <tr>
                    <th className="p-4 pl-8 text-xs font-bold text-gray-400 uppercase tracking-wider">ID</th>
                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Client Info</th>
                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Service</th>
                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Staff</th>
                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Time</th>
                    <th className="p-4 pr-8 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                    </tr>
                </thead>
                <tbody className="text-sm">
                    {filteredAppointments.length > 0 ? filteredAppointments.map(apt => {
                    const service = services.find(s => s.id === apt.serviceId);
                    const staffMem = staff.find(s => s.id === apt.staffId);
                    const client = clients.find(c => c.id === apt.clientId) || { name: 'Client One' };
                    return (
                        <tr key={apt.id} className="bg-white hover:bg-gray-50 hover:shadow-lg transition-all rounded-2xl shadow-sm border border-gray-50">
                            <td className="p-4 pl-8 text-gray-400 text-xs font-mono rounded-l-2xl">#{String(apt.id).slice(-4)}</td>
                            <td className="p-4"><div className="flex items-center gap-4"><div className="w-9 h-9 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-bold">{client.name.substring(0, 2).toUpperCase()}</div><span className="font-bold text-gray-800">{client.name}</span></div></td>
                            <td className="p-4"><div className="font-bold text-gray-800">{service?.name}</div><div className="text-xs text-gray-500 font-medium">₱{apt.price}</div></td>
                            <td className="p-4 text-gray-600 font-medium">{staffMem?.name || 'Unassigned'}</td>
                            <td className="p-4"><div className="flex items-center gap-2 text-gray-800 font-medium"><CalendarIcon size={14} className="text-gray-400"/> {apt.date}</div><div className="text-xs text-gray-400 mt-1 pl-6">{apt.time}</div></td>
                            <td className="p-4 pr-8 rounded-r-2xl"><Badge color={apt.status === 'Confirmed' ? 'green' : apt.status === 'Pending' ? 'yellow' : apt.status === 'Completed' ? 'blue' : 'red'}>{apt.status}</Badge></td>
                        </tr>
                    );
                    }) : (<tr><td colSpan={6} className="p-16 text-center text-gray-400 italic">No appointments found matching your filters.</td></tr>)}
                </tbody>
              </table>
          </div>
       </Card>
     </div>
    );
  };

  const renderProfile = () => (
    <div className="animate-fade-in pt-8 max-w-3xl mx-auto px-4 pb-20">
        <h2 className="text-4xl font-extrabold text-gray-900 mb-8 text-center tracking-tight">Administrator Profile</h2>
        
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
            <div className="h-40 bg-gradient-to-r from-brand-pink to-brand-purple relative">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute -bottom-1 left-0 w-full h-12 bg-white rounded-t-[50%]"></div>
            </div>
            
            <div className="px-8 md:px-16 pb-16">
                <div className="relative -mt-24 mb-10 flex flex-col items-center">
                    <div className="w-36 h-36 rounded-full p-1.5 bg-white shadow-2xl">
                        <div className="w-full h-full rounded-full flex items-center justify-center text-white text-5xl font-bold overflow-hidden bg-brand-pink relative cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
                            {adminProfile.avatar ? <img src={adminProfile.avatar} className="w-full h-full object-cover" alt="Profile"/> : "AU"}
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <UploadCloud size={32} />
                            </div>
                        </div>
                         <input type="file" ref={fileInputRef} onChange={handleProfileImageUpload} className="hidden" accept="image/*"/>
                    </div>
                    <div className="text-center mt-6">
                        <h3 className="text-3xl font-bold text-gray-900">{adminProfile.name}</h3>
                        <div className="inline-flex items-center gap-2 mt-2 px-4 py-1.5 bg-pink-50 border border-pink-100 rounded-full text-xs font-bold text-brand-pink uppercase tracking-wide">
                            <Star size={12} className="fill-current"/> Super Admin
                        </div>
                    </div>
                </div>

                <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); alert('Profile Saved!'); }}>
                    <div className="grid grid-cols-1 gap-8">
                        <div className="space-y-6">
                            <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-3 text-lg flex items-center gap-2"><Users size={20} className="text-brand-pink"/> Personal Details</h4>
                            <Input label="Display Name" value={adminProfile.name} onChange={(e) => setAdminProfile({...adminProfile, name: e.target.value})} icon={Users} className="text-lg" />
                            <Input 
                                label="Email Address" 
                                value={adminProfile.email} 
                                readOnly
                                className="bg-gray-50 text-gray-500 cursor-not-allowed border-gray-200 text-lg"
                                icon={Mail} 
                            />
                        </div>
                        <div className="space-y-6">
                            <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-3 text-lg flex items-center gap-2"><Lock size={20} className="text-brand-pink"/> Security</h4>
                            <Input 
                                label="New Password" 
                                type={showPassword ? "text" : "password"} 
                                placeholder="Leave blank to keep current" 
                                icon={Lock} 
                                className="text-lg"
                                suffix={
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="focus:outline-none p-2 text-gray-400 hover:text-brand-pink transition-colors">
                                        {showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
                                    </button>
                                } 
                            />
                        </div>
                    </div>

                    <div className="border-t border-gray-100 pt-10 flex justify-end">
                        <Button type="submit" size="xl" className="shadow-xl shadow-pink-200 font-bold px-10 py-4 rounded-2xl" icon={Save}>Save Changes</Button>
                    </div>
                </form>
            </div>
        </div>
    </div>
  );

  if (loading) return <div className="flex justify-center items-center h-screen text-brand-pink font-bold animate-pulse text-xl">Initializing Admin Dashboard...</div>;

  return (
    <div className="space-y-8 bg-gray-50/30 min-h-full pb-10">
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'services' && renderServices()}
      {activeTab === 'staff' && renderStaff()}
      {activeTab === 'clients' && renderClients()}
      {activeTab === 'bookings' && renderBookings()}
      {activeTab === 'profile' && renderProfile()}
    </div>
  );
};
