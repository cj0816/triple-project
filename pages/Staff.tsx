
import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Card, StatCard, Button, Badge, Input, Select, downloadCSV, Modal } from '../components/UI';
import { api } from '../services/api';
import { User, AppointmentStatus, Appointment, Service, Availability, Notification } from '../types';
import { Calendar, Clock, CheckCircle, XCircle, Search, Download, DollarSign, User as UserIcon, Lock, Mail, Image as ImageIcon, Check, X, Bell, AlertCircle, TrendingUp, Eye, EyeOff, Star, Save, UploadCloud, Plus, Trash2, Pencil, ChevronLeft, ChevronRight } from 'lucide-react';

export const StaffDashboard: React.FC<{ user: User }> = ({ user }) => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Data States
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [clients, setClients] = useState<User[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Filter States
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [bookingDateFilter, setBookingDateFilter] = useState('');
  
  // Earnings Filter
  const [earningsPeriod, setEarningsPeriod] = useState('Monthly');

  // Schedule State
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // UI States
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Schedule Modal States
  const [isAvailModalOpen, setAvailModalOpen] = useState(false);
  const [editingAvailId, setEditingAvailId] = useState<number | string | null>(null);
  const [availForm, setAvailForm] = useState({ date: new Date().toISOString().split('T')[0], time: '', status: true });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [staffProfile, setStaffProfile] = useState({
      name: user.name,
      avatar: user.avatar || '', 
  });

  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/bookings')) setActiveTab('bookings');
    else if (path.includes('/schedule')) setActiveTab('schedule');
    else if (path.includes('/earnings')) setActiveTab('earnings');
    else if (path.includes('/profile')) setActiveTab('profile');
    else setActiveTab('overview');
  }, [location]);

  const loadData = async () => {
    try {
      const [apts, servs, clientData, availData, notifs] = await Promise.all([
        api.getAppointments(user.id, 'staff'),
        api.getServices(),
        api.getClients(),
        api.getAvailability(user.id),
        api.getNotifications(user.id)
      ]);
      setAppointments(apts);
      setServices(servs);
      setClients(clientData);
      setAvailability(availData);
      setNotifications(notifs);
    } catch (e) {
      console.error("Error loading staff data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(async () => {
        const notifs = await api.getNotifications(user.id);
        setNotifications(notifs);
    }, 10000);
    return () => clearInterval(interval);
  }, [user.id, activeTab]);

  const handleUpdateStatus = async (id: number | string, status: AppointmentStatus) => {
      await api.updateAppointmentStatus(id, status);
      loadData();
  };

  const openAvailabilityModal = (avail?: Availability) => {
      if (avail) {
          setEditingAvailId(avail.id);
          setAvailForm({
              date: avail.date,
              time: avail.time,
              status: avail.status === 'Available'
          });
      } else {
          setEditingAvailId(null);
          setAvailForm({ date: new Date().toISOString().split('T')[0], time: '', status: true });
      }
      setAvailModalOpen(true);
  };

  const handleSaveAvailability = async () => {
      if(!availForm.time) return alert('Please select a time slot');
      
      if (!editingAvailId) {
          const isDuplicate = availability.some(a => a.date === availForm.date && a.time === availForm.time);
          if (isDuplicate) { alert('This time slot is already added.'); return; }
      }

      const data = { 
          staffId: user.id, 
          date: availForm.date, 
          time: availForm.time, 
          status: (availForm.status ? 'Available' : 'Unavailable') as 'Available' | 'Unavailable'
      };

      if (editingAvailId) {
          await api.updateAvailability(editingAvailId, data);
      } else {
          await api.addAvailability(data);
      }
      
      setAvailModalOpen(false);
      loadData();
  };

  const handleQuickToggleAvailability = async (avail: Availability) => {
      const newStatus = avail.status === 'Available' ? 'Unavailable' : 'Available';
      await api.updateAvailability(avail.id, { status: newStatus });
      loadData();
  }

  const handleDeleteAvailability = async (id: number | string) => {
      if(window.confirm('Are you sure you want to remove this slot?')) {
          await api.deleteAvailability(id);
          loadData();
      }
  };

  const handleMarkAllRead = async () => {
      await api.markAllNotificationsAsRead(user.id);
      const updated = notifications.map(n => ({ ...n, isRead: true }));
      setNotifications(updated);
  };

  const handleNotificationClick = async (id: number | string) => {
      await api.markNotificationAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  // Profile Handlers
  const handleProfileImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setStaffProfile(prev => ({ ...prev, avatar: reader.result as string }));
        };
        reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          const updatedUser = await api.updateProfile(user.id, {
              name: staffProfile.name,
              avatar: staffProfile.avatar,
          });
          localStorage.setItem('salon_user', JSON.stringify(updatedUser));
          alert("Profile updated successfully!");
          window.location.reload();
      } catch (error) {
          alert("Failed to update profile.");
      }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // ... Render Helpers ...
  const renderNotificationBell = () => (
      <div className="relative">
          <button onClick={() => setShowNotifications(!showNotifications)} className="p-3 rounded-xl bg-white text-gray-500 hover:text-brand-pink shadow-sm border border-gray-100 transition-all relative">
              <Bell size={20} />
              {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>}
          </button>
          
          {showNotifications && (
              <div className="absolute right-0 mt-4 w-96 bg-white rounded-[2rem] shadow-2xl border border-gray-100 z-50 animate-scale-up overflow-hidden ring-1 ring-black ring-opacity-5">
                  <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50 backdrop-blur-sm">
                      <h4 className="font-bold text-gray-800">Notifications</h4>
                      <button onClick={handleMarkAllRead} className="text-xs font-bold text-brand-pink hover:text-brand-purple uppercase tracking-wide">Mark all read</button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                          <div className="p-10 text-center flex flex-col items-center">
                              <Bell size={32} className="text-gray-200 mb-2"/>
                              <span className="text-gray-400 font-medium">All caught up!</span>
                          </div>
                      ) : (
                          notifications.map(notif => (
                              <div key={notif.id} onClick={() => handleNotificationClick(notif.id)} className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer ${!notif.isRead ? 'bg-pink-50/20' : ''}`}>
                                  <div className="flex justify-between items-start mb-1">
                                      <Badge color={notif.type === 'booking' ? 'green' : notif.type === 'cancellation' ? 'red' : 'blue'}>{notif.type}</Badge>
                                      <span className="text-[10px] text-gray-400 font-bold">{notif.date.split(' ')[1]} {notif.date.split(' ')[2]}</span>
                                  </div>
                                  <p className={`text-sm mt-1 leading-relaxed ${!notif.isRead ? 'font-bold text-gray-800' : 'text-gray-600'}`}>{notif.message}</p>
                              </div>
                          ))
                      )}
                  </div>
              </div>
          )}
      </div>
  );

  const renderOverview = () => {
    const todaysBookings = appointments.filter(a => a.date === dateFilter);
    const pendingCount = appointments.filter(a => a.status === AppointmentStatus.PENDING).length;
    const todayCount = appointments.filter(a => a.date === new Date().toISOString().split('T')[0]).length;
    const monthRevenue = appointments.filter(a => a.status === AppointmentStatus.COMPLETED && a.date.startsWith(new Date().toISOString().slice(0, 7))).reduce((sum, a) => sum + a.price, 0);
    const latestReviewApt = appointments.filter(a => a.status === AppointmentStatus.COMPLETED && a.review).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    
    return (
      <div className="space-y-8 animate-fade-in max-w-7xl mx-auto pt-8 pb-12">
         <div className="flex flex-col lg:flex-row justify-between items-end gap-6 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
            <div><h1 className="text-3xl font-black text-gray-900 tracking-tighter">Hello, {user.name}</h1></div>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                <div className="relative w-full sm:w-64"><Search className="absolute left-4 top-3 text-gray-400" size={18} /><input placeholder="Search..." className="w-full pl-12 pr-4 py-3 border-0 rounded-2xl bg-gray-50 text-sm focus:ring-2 focus:ring-brand-pink text-gray-900 shadow-inner" /></div>
                <div className="relative w-full sm:w-auto"><Calendar className="absolute left-4 top-3 text-gray-400" size={18} /><input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="w-full pl-12 pr-4 py-3 border-0 rounded-2xl bg-gray-50 text-sm focus:ring-2 focus:ring-brand-pink text-gray-900 shadow-inner" /></div>
                {renderNotificationBell()}
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard title="Pending Requests" value={pendingCount} icon={AlertCircle} color="bg-yellow-500" />
            <StatCard title="Today's Bookings" value={todayCount} icon={Calendar} color="bg-blue-500" />
            <StatCard title="Revenue (Month)" value={`₱${monthRevenue.toLocaleString()}`} icon={TrendingUp} color="bg-green-500" />
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                <div className="flex justify-between items-center"><h3 className="text-xl font-bold text-gray-800">Appointments for {dateFilter}</h3><Badge color="pink">{todaysBookings.length} Total</Badge></div>
                {todaysBookings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-48 bg-white border-2 border-dashed border-gray-100 rounded-[2rem]"><p className="text-gray-400 font-medium">No appointments scheduled.</p></div>
                ) : (
                    <div className="space-y-4">
                        {todaysBookings.map(apt => {
                             const service = services.find(s => s.id === apt.serviceId);
                             const client = clients.find(c => c.id === apt.clientId) || { name: 'Unknown' };
                             return (
                                 <div key={apt.id} className="flex items-center justify-between p-6 bg-white rounded-[2rem] shadow-sm border-l-8 border-l-brand-pink border border-gray-50 hover:shadow-xl hover:shadow-gray-200/50 transition-all">
                                     <div className="flex items-center gap-6">
                                         <div className="text-brand-purple font-black text-xl px-5 py-3 bg-pink-50 rounded-2xl">{apt.time}</div>
                                         <div><h4 className="font-bold text-gray-900 text-lg">{client.name}</h4><p className="text-sm text-gray-500 font-medium mt-1">{service?.name} • {service?.duration} mins</p></div>
                                     </div>
                                     <Badge color={apt.status === 'Confirmed' ? 'green' : 'yellow'}>{apt.status}</Badge>
                                 </div>
                             )
                        })}
                    </div>
                )}
            </div>
            
            <div className="space-y-6">
                <div>
                    <h3 className="font-bold text-gray-800 mb-4">Upcoming</h3>
                    <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm min-h-[120px] flex items-center justify-center text-gray-400 text-sm font-medium">No upcoming bookings.</div>
                </div>
                <div>
                    <h3 className="font-bold text-gray-800 mb-4">Recent Feedback</h3>
                    {latestReviewApt && latestReviewApt.review ? (
                        <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm border-l-4 border-l-yellow-400">
                            <div className="flex justify-between items-start mb-3"><h4 className="font-bold text-gray-900">Client One</h4><div className="text-yellow-400 text-xs flex gap-0.5">{'★'.repeat(latestReviewApt.review.rating)}</div></div>
                            <p className="text-gray-600 text-sm italic leading-relaxed">"{latestReviewApt.review.comment}"</p>
                        </div>
                    ) : (
                        <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-center text-gray-400 text-sm font-medium">No recent reviews.</div>
                    )}
                </div>
            </div>
         </div>
      </div>
    );
  };

  const renderBookings = () => {
     const filtered = appointments.filter(apt => {
         const client = clients.find(c => c.id === apt.clientId);
         const matchesSearch = client?.name.toLowerCase().includes(searchQuery.toLowerCase());
         const matchesStatus = statusFilter === 'All Statuses' ? true : apt.status === statusFilter;
         const matchesDate = bookingDateFilter ? apt.date === bookingDateFilter : true;
         return matchesSearch && matchesStatus && matchesDate;
     });

     return (
       <div className="space-y-6 animate-fade-in max-w-7xl mx-auto pt-8 pb-12">
          <div><h2 className="text-3xl font-black text-gray-900 tracking-tighter">Booking Management</h2><p className="text-gray-500 font-medium">Manage your appointment requests</p></div>

          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 flex flex-wrap gap-4 items-end shadow-sm">
               <div className="flex flex-col gap-1 flex-1 min-w-[200px]"><div className="relative"><Search className="absolute left-4 top-3 text-gray-400" size={16} /><input placeholder="Search client..." className="w-full pl-12 pr-4 py-3 border-0 rounded-2xl bg-gray-50 text-gray-900 text-sm focus:ring-2 focus:ring-brand-pink shadow-inner" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} /></div></div>
               <div className="flex flex-col gap-1 w-full sm:w-auto"><div className="relative"><input type="date" className="pl-4 pr-10 py-3 border-0 bg-gray-50 text-gray-900 rounded-2xl text-sm focus:ring-2 focus:ring-brand-pink shadow-inner" value={bookingDateFilter} onChange={(e) => setBookingDateFilter(e.target.value)} /><Calendar className="absolute right-4 top-3 text-gray-400 pointer-events-none" size={16} /></div></div>
               <div className="flex flex-col gap-1 w-48"><select className="w-full px-4 py-3 border-0 rounded-2xl bg-gray-50 text-gray-900 text-sm focus:ring-2 focus:ring-brand-pink appearance-none shadow-inner" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option>All Statuses</option>{Object.values(AppointmentStatus).map(s => <option key={s} value={s}>{s}</option>)}</select></div>
               <Button variant="primary" className="bg-brand-pink hover:bg-pink-600 border-none h-[46px] rounded-2xl px-6" icon={Download} onClick={() => downloadCSV(filtered, 'staff-bookings')}>Export</Button>
          </div>

          <Card className="p-0 overflow-hidden shadow-xl shadow-gray-200/50 border-0 rounded-[2.5rem]">
             <div className="p-4">
             <table className="w-full text-left border-separate border-spacing-y-2">
                 <thead><tr><th className="p-4 pl-8 text-xs font-bold text-gray-400 uppercase tracking-wider">Client</th><th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Service Details</th><th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date & Time</th><th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th><th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Review</th><th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right pr-8">Actions</th></tr></thead>
                 <tbody className="text-sm">
                     {filtered.map(apt => {
                         const client = clients.find(c => c.id === apt.clientId) || { name: 'Unknown', email: '' };
                         const service = services.find(s => s.id === apt.serviceId);
                         return (
                             <tr key={apt.id} className="bg-white hover:bg-gray-50 hover:shadow-lg transition-all rounded-2xl border border-gray-50 shadow-sm">
                                 <td className="p-5 pl-8 rounded-l-2xl"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-sm">{client.name.substring(0,2)}</div><div><div className="font-bold text-gray-900 text-sm">{client.name}</div><div className="text-xs text-gray-500">{client.email || 'client@gmail.com'}</div></div></div></td>
                                 <td className="p-5"><div className="font-medium text-gray-900 text-sm">{service?.name}</div><div className="text-xs text-gray-500">{service?.duration} mins • ₱{service?.price}</div></td>
                                 <td className="p-5 text-sm text-gray-600"><div className="flex items-center gap-2 text-brand-pink mb-1"><Calendar size={14}/> {apt.date}</div><div className="flex items-center gap-2 text-gray-400"><Clock size={14}/> {apt.time}</div></td>
                                 <td className="p-5"><Badge color={apt.status === 'Confirmed' ? 'green' : apt.status === 'Pending' ? 'yellow' : apt.status === 'Completed' ? 'blue' : 'red'}>{apt.status}</Badge></td>
                                 <td className="p-5 text-xs italic text-gray-500">{apt.review ? (<div><div className="text-yellow-500 text-xs flex gap-0.5">{'★'.repeat(apt.review.rating)}</div><p className="truncate w-32 mt-1" title={apt.review.comment}>"{apt.review.comment}"</p></div>) : '-'}</td>
                                 <td className="p-5 text-right rounded-r-2xl"><div className="flex justify-end gap-2">{apt.status === AppointmentStatus.PENDING && (<><Button size="sm" className="bg-green-500 hover:bg-green-600 text-white border-none px-3 rounded-lg" icon={Check} onClick={() => handleUpdateStatus(apt.id, AppointmentStatus.CONFIRMED)}>CONFIRM</Button><Button size="sm" variant="white" className="text-red-500 border-red-200 hover:bg-red-50 px-3 rounded-lg" icon={X} onClick={() => handleUpdateStatus(apt.id, AppointmentStatus.REJECTED)}>REJECT</Button></>)}{apt.status === AppointmentStatus.CONFIRMED && (<><Button size="sm" className="bg-brand-purple hover:bg-purple-600 text-white border-none px-3 rounded-lg" icon={CheckCircle} onClick={() => handleUpdateStatus(apt.id, AppointmentStatus.COMPLETED)}>COMPLETE</Button><Button size="sm" variant="white" className="text-gray-500 border-gray-200 hover:bg-gray-100 px-3 rounded-lg" icon={XCircle} onClick={() => handleUpdateStatus(apt.id, AppointmentStatus.CANCELLED)}>CANCEL</Button></>)}{['Completed', 'Cancelled', 'Rejected'].includes(apt.status) && (<span className="text-xs text-gray-400 italic font-medium">No actions</span>)}</div></td>
                             </tr>
                         )
                     })}
                 </tbody>
             </table>
             </div>
          </Card>
       </div>
     );
  };

  const renderSchedule = () => {
      const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
      
      const daysInMonth = [];
      const paddingDays = startOfMonth.getDay(); // 0 for Sunday, 1 for Monday...

      // Previous month padding
      for(let i=0; i<paddingDays; i++) {
          daysInMonth.push(null);
      }

      // Days of the current month
      for(let i=1; i<=endOfMonth.getDate(); i++) {
          daysInMonth.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i));
      }

      const monthAppointments = appointments.filter(apt => {
          const d = new Date(apt.date);
          return d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear() && apt.status !== AppointmentStatus.CANCELLED && apt.status !== AppointmentStatus.REJECTED;
      });

      const monthAvailability = availability.filter(avail => {
          const d = new Date(avail.date);
          return d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
      });

      const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
      const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

      return (
          <div className="max-w-7xl mx-auto space-y-10 animate-fade-in pt-8 pb-12">
              <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex items-center gap-4">
                      <div className="flex gap-2">
                          <Button size="sm" variant="white" onClick={prevMonth} icon={ChevronLeft} className="rounded-full w-10 h-10 p-0 flex items-center justify-center" />
                          <Button size="sm" variant="white" onClick={nextMonth} icon={ChevronRight} className="rounded-full w-10 h-10 p-0 flex items-center justify-center" />
                      </div>
                      <h2 className="text-3xl font-black text-gray-900 tracking-tighter">
                          {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </h2>
                  </div>
                  <div className="flex gap-3">
                       <Button variant="secondary" icon={Plus} onClick={() => openAvailabilityModal()}>Add Availability</Button>
                  </div>
              </div>

              {/* Monthly Calendar Grid */}
              <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-[2rem] overflow-hidden border border-gray-200 shadow-sm">
                  {/* Headers */}
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="bg-gray-50 p-4 text-center text-xs font-bold uppercase text-gray-400 tracking-wider">
                          {day}
                      </div>
                  ))}

                  {/* Days */}
                  {daysInMonth.map((date, index) => {
                      if (!date) return <div key={`pad-${index}`} className="bg-white/50 min-h-[140px]"></div>;

                      const dateStr = date.toISOString().split('T')[0];
                      const isToday = dateStr === new Date().toISOString().split('T')[0];
                      
                      const dayApts = monthAppointments.filter(a => a.date === dateStr).sort((a,b) => a.time.localeCompare(b.time));
                      const dayAvails = monthAvailability.filter(a => a.date === dateStr).sort((a,b) => a.time.localeCompare(b.time));

                      return (
                          <div key={dateStr} className={`bg-white p-2 min-h-[140px] group transition-colors hover:bg-gray-50 relative flex flex-col gap-1 ${isToday ? 'ring-inset ring-2 ring-brand-pink bg-pink-50/30' : ''}`}>
                              <div className="flex justify-between items-start p-1">
                                  <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-brand-pink text-white' : 'text-gray-700'}`}>
                                      {date.getDate()}
                                  </span>
                              </div>
                              
                              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1 pr-1 max-h-[100px]">
                                  {/* Appointments */}
                                  {dayApts.map(apt => (
                                      <div key={apt.id} className="bg-blue-50 border border-blue-100 text-blue-700 rounded-lg px-2 py-1 text-[10px] font-bold truncate" title={`${apt.time} - ${clients.find(c => c.id === apt.clientId)?.name}`}>
                                          {apt.time} • {clients.find(c => c.id === apt.clientId)?.name.split(' ')[0]}
                                      </div>
                                  ))}

                                  {/* Availability Slots */}
                                  {dayAvails.map(avail => (
                                      <div 
                                        key={avail.id} 
                                        onClick={() => openAvailabilityModal(avail)}
                                        className={`border rounded-lg px-2 py-1 text-[10px] font-bold truncate cursor-pointer flex justify-between items-center ${avail.status === 'Available' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}
                                      >
                                          <span>{avail.time}</span>
                                          <span className="opacity-60 text-[8px] uppercase">{avail.status === 'Available' ? 'Open' : 'Off'}</span>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      );
                  })}
              </div>

              {/* Availability Management Section */}
              <div id="availability-section" className="border-t border-gray-200 pt-12 mt-8">
                  <div className="text-center mb-10">
                      <h3 className="text-2xl font-black text-gray-900 tracking-tighter">Availability Settings</h3>
                      <p className="text-gray-500">Control when clients can book you</p>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Active Slots List */}
                      <div className="lg:col-span-12">
                          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden h-full min-h-[400px] flex flex-col">
                              <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                                  <h4 className="font-bold text-gray-800 text-lg">Active Slots</h4>
                                  <Badge color="blue">{availability.length} Slots</Badge>
                              </div>
                              <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-3">
                                  {availability.length === 0 ? (
                                      <div className="h-full flex flex-col items-center justify-center text-gray-400 italic">
                                          <Calendar size={48} className="mb-4 text-gray-200"/>
                                          No custom availability set.
                                      </div>
                                  ) : (
                                      availability.map(avail => (
                                          <div key={avail.id} className="flex justify-between items-center p-4 bg-white hover:bg-gray-50 rounded-2xl border border-gray-100 shadow-sm transition-all group">
                                              <div className="flex items-center gap-4">
                                                  <div className="bg-gray-100 text-gray-600 font-black px-3 py-2 rounded-xl text-sm">{avail.time}</div>
                                                  <div>
                                                      <div className="font-bold text-gray-900 text-sm">{new Date(avail.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div>
                                                      <div 
                                                        className={`text-xs font-bold cursor-pointer hover:underline ${avail.status === 'Available' ? 'text-green-500' : 'text-red-500'}`}
                                                        onClick={() => handleQuickToggleAvailability(avail)}
                                                      >
                                                          {avail.status} (Click to toggle)
                                                      </div>
                                                  </div>
                                              </div>
                                              <div className="flex gap-2">
                                                  <Button size="sm" variant="white" className="text-gray-400 hover:text-brand-pink border-gray-200" onClick={() => openAvailabilityModal(avail)} icon={Pencil}>Edit</Button>
                                                  <Button size="sm" variant="white" className="text-gray-400 hover:text-red-500 hover:bg-red-50 border-gray-200" onClick={() => handleDeleteAvailability(avail.id)} icon={Trash2}>Remove</Button>
                                              </div>
                                          </div>
                                      ))
                                  )}
                              </div>
                          </div>
                      </div>
                  </div>
              </div>

              {/* Add/Edit Availability Modal */}
              <Modal isOpen={isAvailModalOpen} onClose={() => setAvailModalOpen(false)} title={editingAvailId ? "Edit Slot" : "Add New Slot"}>
                  <div className="space-y-6">
                      <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Date</label>
                          <input type="date" className="w-full border-0 rounded-2xl px-5 py-4 bg-gray-50 text-gray-900 focus:ring-2 focus:ring-brand-pink text-sm font-medium shadow-inner" value={availForm.date} onChange={e => setAvailForm({...availForm, date: e.target.value})}/>
                      </div>
                      <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Time</label>
                          <input type="time" className="w-full border-0 rounded-2xl px-5 py-4 bg-gray-50 text-gray-900 focus:ring-2 focus:ring-brand-pink text-sm font-medium shadow-inner" value={availForm.time} onChange={e => setAvailForm({...availForm, time: e.target.value})}/>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 cursor-pointer" onClick={() => setAvailForm({...availForm, status: !availForm.status})}>
                          <div className={`w-10 h-6 rounded-full relative transition-colors ${availForm.status ? 'bg-green-500' : 'bg-gray-300'}`}>
                              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${availForm.status ? 'left-5' : 'left-1'}`}></div>
                          </div>
                          <div>
                              <span className="block text-sm font-bold text-gray-800">{availForm.status ? 'Available' : 'Unavailable'}</span>
                              <span className="text-xs text-gray-500">{availForm.status ? 'Clients can book this slot' : 'Mark as blocked time'}</span>
                          </div>
                      </div>
                      <div className="flex gap-3 pt-4">
                          <Button variant="ghost" onClick={() => setAvailModalOpen(false)} className="flex-1">Cancel</Button>
                          <Button onClick={handleSaveAvailability} className="flex-1 shadow-lg shadow-pink-200">{editingAvailId ? "Save Changes" : "Add to Schedule"}</Button>
                      </div>
                  </div>
              </Modal>
          </div>
      );
  };

  const renderEarnings = () => {
      const completedApts = appointments.filter(a => a.status === AppointmentStatus.COMPLETED);
      const totalRevenue = completedApts.reduce((sum, apt) => sum + apt.price, 0);

      return (
          <div className="space-y-8 animate-fade-in max-w-7xl mx-auto pt-8 pb-12">
              <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Earnings Overview</h2>
              <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 flex flex-wrap gap-4 items-center shadow-sm">
                 <div className="w-40"><Select options={[{value: 'Weekly', label: 'Weekly'}, {value: 'Monthly', label: 'Monthly'}, {value: 'Yearly', label: 'Yearly'}]} value={earningsPeriod} onChange={(e) => setEarningsPeriod(e.target.value)} className="w-full border-0 bg-gray-50 rounded-2xl shadow-inner" /></div>
                 <div><input type="date" className="border-0 rounded-2xl px-4 py-3 text-sm bg-gray-50 text-gray-900 focus:ring-2 focus:ring-brand-pink shadow-inner" /></div>
                 <div className="flex-1"><div className="relative"><Search className="absolute left-4 top-3.5 text-gray-400" size={16} /><input placeholder="Search service name..." className="w-full pl-12 pr-4 py-3 border-0 rounded-2xl bg-gray-50 text-sm text-gray-900 focus:ring-2 focus:ring-brand-pink shadow-inner" /></div></div>
                 <Button variant="primary" icon={Download} onClick={() => downloadCSV(completedApts, 'staff-earnings')} className="rounded-2xl px-6 h-[46px]">Export</Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-green-200">
                      <div className="flex items-center gap-4 mb-4"><div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"><DollarSign size={32} /></div><span className="font-bold text-lg opacity-90">Revenue ({earningsPeriod})</span></div>
                      <h3 className="text-5xl font-black tracking-tight">₱{totalRevenue.toFixed(2)}</h3>
                  </div>
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-blue-200">
                      <div className="flex items-center gap-4 mb-4"><div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"><CheckCircle size={32} /></div><span className="font-bold text-lg opacity-90">Completed Services</span></div>
                      <h3 className="text-5xl font-black tracking-tight">{completedApts.length}</h3>
                  </div>
              </div>

              <Card title="Transaction History" className="p-0 overflow-hidden border-0 shadow-xl shadow-gray-200/50 rounded-[2.5rem]">
                  <div className="p-4">
                  <table className="w-full text-left border-separate border-spacing-y-2">
                      <thead><tr><th className="p-4 pl-8 text-xs font-bold text-gray-500 uppercase">ID</th><th className="p-4 text-xs font-bold text-gray-500 uppercase">Date</th><th className="p-4 text-xs font-bold text-gray-500 uppercase">Service</th><th className="p-4 pr-8 text-xs font-bold text-gray-500 uppercase text-right">Amount</th></tr></thead>
                      <tbody className="text-sm">
                          {completedApts.map(apt => {
                              const service = services.find(s => s.id === apt.serviceId);
                              return (
                                  <tr key={apt.id} className="bg-white hover:bg-gray-50 transition-colors rounded-2xl shadow-sm border border-gray-50">
                                      <td className="p-5 pl-8 text-gray-900 font-bold rounded-l-2xl">#{String(apt.id).slice(-4)}</td>
                                      <td className="p-5 text-gray-600">{apt.date} {apt.time}</td>
                                      <td className="p-5 text-gray-800 font-medium">{service?.name}</td>
                                      <td className="p-5 pr-8 text-right font-black text-gray-900 rounded-r-2xl">₱{apt.price.toFixed(2)}</td>
                                  </tr>
                              )
                          })}
                      </tbody>
                  </table>
                  </div>
              </Card>
          </div>
      );
  };

  const renderProfile = () => (
      <div className="max-w-3xl mx-auto animate-fade-in pt-8 pb-12">
          <h2 className="text-4xl font-black text-gray-900 mb-8 text-center tracking-tighter">My Staff Profile</h2>
          
          <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
             <div className="h-40 bg-gradient-to-r from-blue-500 to-indigo-600 relative">
                 <div className="absolute inset-0 bg-black/10"></div>
                 <div className="absolute -bottom-1 left-0 w-full h-12 bg-white rounded-t-[50%]"></div>
             </div>
             
             <div className="px-8 md:px-16 pb-16">
                 <div className="relative -mt-24 mb-10 flex flex-col items-center">
                     <div className="w-36 h-36 rounded-full p-1.5 bg-white shadow-2xl">
                         <div className="w-full h-full rounded-full flex items-center justify-center text-white text-4xl font-bold overflow-hidden bg-brand-purple relative cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
                            {staffProfile.avatar ? <img src={staffProfile.avatar} className="w-full h-full object-cover" alt="Profile"/> : "JR"}
                             <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <UploadCloud size={32} />
                            </div>
                         </div>
                         <input type="file" ref={fileInputRef} onChange={handleProfileImageUpload} className="hidden" accept="image/*"/>
                     </div>
                     <div className="text-center mt-6">
                         <h3 className="text-3xl font-bold text-gray-900">{user.name}</h3>
                         <div className="inline-flex items-center gap-2 mt-2 px-4 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-xs font-bold text-blue-600 uppercase tracking-wide">
                             <Star size={12} className="fill-current"/> Staff Member
                         </div>
                     </div>
                 </div>

                 <form className="space-y-8" onSubmit={handleSaveProfile}>
                    <div className="grid grid-cols-1 gap-8">
                        <div className="space-y-6">
                            <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-3 text-lg flex items-center gap-2"><UserIcon size={20} className="text-brand-pink"/> Personal Details</h4>
                            <Input label="Full Name" defaultValue={staffProfile.name} onChange={(e) => setStaffProfile({...staffProfile, name: e.target.value})} icon={UserIcon} className="text-lg" />
                            <Input label="Email Address" defaultValue={user.email} readOnly className="bg-gray-50 cursor-not-allowed text-gray-500 text-lg border-0" icon={Mail} />
                        </div>
                        <div className="space-y-6">
                            <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-3 text-lg flex items-center gap-2"><Lock size={20} className="text-brand-pink"/> Security</h4>
                            <Input 
                                label="New Password" 
                                type={showPassword ? "text" : "password"} 
                                placeholder="Leave blank to keep current" 
                                icon={Lock} 
                                className="text-lg" 
                                suffix={<button type="button" onClick={() => setShowPassword(!showPassword)} className="focus:outline-none p-2 text-gray-400 hover:text-brand-pink">{showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button>} 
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

  if (loading) return <div className="p-12 text-center text-brand-pink font-bold text-xl animate-pulse">Loading Staff Portal...</div>;

  return (
    <div className="relative bg-gray-50/30 min-h-full">
       <div className="space-y-8 pt-2">
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'bookings' && renderBookings()}
            {activeTab === 'schedule' && renderSchedule()}
            {activeTab === 'earnings' && renderEarnings()}
            {activeTab === 'profile' && renderProfile()}
       </div>
    </div>
  );
};
