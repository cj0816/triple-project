
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Badge, Input, Modal, Select } from '../components/UI';
import { api, TIME_SLOTS } from '../services/api';
import { Service, StaffMember, AppointmentStatus, User, Appointment } from '../types';
import { Calendar, Clock, CheckCircle, Scissors, User as UserIcon, Sparkles, Lock, Mail, Eye, EyeOff, Save, Plus, Search, Star, ChevronRight, History, MapPin, ChevronLeft, RotateCcw, XCircle, Filter, UploadCloud } from 'lucide-react';

interface ClientDashboardProps {
  user: User;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({ user }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState<'home' | 'book' | 'history' | 'profile'>('home');
  const [loading, setLoading] = useState(true);
  
  // Data State
  const [services, setServices] = useState<Service[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  // Booking State - 3 Steps
  const [step, setStep] = useState(1);
  const [bookingCategory, setBookingCategory] = useState('All');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);

  // History State
  const [aptTab, setAptTab] = useState<'upcoming' | 'past'>('upcoming');
  const [aptSearch, setAptSearch] = useState('');

  // Review State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [targetReviewAptId, setTargetReviewAptId] = useState<number | string | null>(null);

  // Profile State
  const [showPassword, setShowPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [clientProfile, setClientProfile] = useState({
      name: user.name,
      avatar: user.avatar || '', 
  });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [sData, staffData, aptData] = await Promise.all([
          api.getServices(),
          api.getStaff(),
          api.getAppointments(user.id, 'client')
        ]);
        setServices(sData.filter(s => s.isActive));
        setStaffList(staffData);
        setAppointments(aptData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      } catch (e) {
        console.error("Error loading client data", e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user.id, view]);

  const resetBookingState = () => {
      setStep(1);
      setBookingCategory('All');
      setSelectedService(null);
      setSelectedStaff(null);
      setSelectedDate('');
      setSelectedTime('');
      setBookingSuccess(false);
      setShowCustomDatePicker(false);
  };

  useEffect(() => {
    const path = location.pathname;
    
    // Auto-refresh booking session for new entry if leaving page after confirmation
    if (!path.includes('/book') && bookingSuccess) {
        resetBookingState();
    }

    if (path.includes('/profile')) setView('profile');
    else if (path.includes('/book')) setView('book');
    else if (path.includes('/dashboard')) setView('history'); 
    else setView('home');
  }, [location, bookingSuccess]);

  // --- Booking Handlers ---
  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);
  
  const handleConfirmBooking = async () => {
    if (!selectedService || !selectedDate || !selectedTime) return;
    setSubmitting(true);
    try {
      await api.createAppointment({
        clientId: user.id,
        serviceId: selectedService.id,
        staffId: selectedStaff?.id, 
        date: selectedDate,
        time: selectedTime,
        price: selectedService.price
      });
      setBookingSuccess(true);
      const apts = await api.getAppointments(user.id, 'client');
      setAppointments(apts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (e: any) {
      alert(e.message || "Failed to book.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRebook = (apt: Appointment) => {
      const serviceToRebook = services.find(s => s.id === apt.serviceId);
      
      if (!serviceToRebook || !serviceToRebook.isActive) {
          alert("This service is no longer available.");
          return;
      }

      const staffToRebook = staffList.find(s => s.id === apt.staffId);

      // Pre-fill booking state
      setSelectedService(serviceToRebook);
      setBookingCategory('All'); 
      // Only pre-select staff if they are still active, otherwise allow auto-assign (null)
      setSelectedStaff(staffToRebook && staffToRebook.isActive ? staffToRebook : null);
      
      // Reset Date/Time
      setSelectedDate('');
      setSelectedTime('');
      setBookingSuccess(false);

      // Jump to Step 3 (Date Selection)
      setStep(3);
      setView('book');
      navigate('/client/book');
  };

  const handleCancelAppointment = async (id: number | string) => {
      if (window.confirm("Are you sure you want to cancel this appointment? This action cannot be undone.")) {
          try {
              await api.updateAppointmentStatus(id, AppointmentStatus.CANCELLED);
              // Refresh list
              const apts = await api.getAppointments(user.id, 'client');
              setAppointments(apts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
          } catch (e) {
              alert("Failed to cancel appointment. Please try again.");
          }
      }
  };

  const openReviewModal = (id: number | string) => {
      setTargetReviewAptId(id);
      setReviewForm({ rating: 5, comment: '' });
      setReviewModalOpen(true);
  };

  const submitReview = async (e: React.FormEvent) => {
      e.preventDefault();
      if(targetReviewAptId) {
          await api.addReview(targetReviewAptId, reviewForm);
          setReviewModalOpen(false);
          const updatedApts = appointments.map(a => a.id === targetReviewAptId ? { ...a, review: reviewForm } : a);
          setAppointments(updatedApts);
      }
  };

  const generateDateOptions = () => {
      const options = [];
      const today = new Date();
      
      for (let i = 0; i < 7; i++) {
          const d = new Date(today);
          d.setDate(today.getDate() + i);
          const dateStr = d.toISOString().split('T')[0];
          const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
          options.push({ value: dateStr, label: label });
      }
      options.push({ value: 'custom', label: 'Pick a specific date...' });
      return options;
  };

  const handleDateSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      if (val === 'custom') {
          setShowCustomDatePicker(true);
          setSelectedDate('');
      } else {
          setShowCustomDatePicker(false);
          setSelectedDate(val);
      }
  };

  // Profile Handlers
  const handleProfileImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setClientProfile(prev => ({ ...prev, avatar: reader.result as string }));
        };
        reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          const updatedUser = await api.updateProfile(user.id, {
              name: clientProfile.name,
              avatar: clientProfile.avatar,
          });
          localStorage.setItem('salon_user', JSON.stringify(updatedUser));
          alert("Profile updated successfully!");
          window.location.reload();
      } catch (error) {
          alert("Failed to update profile.");
      }
  };

  // --- Renderers ---

  const renderHome = () => {
    // Find next upcoming appointment (Pending or Confirmed, and date is today or future)
    const upcoming = appointments
        .filter(a => ['Pending', 'Confirmed'].includes(a.status) && new Date(a.date) >= new Date(new Date().setHours(0,0,0,0)))
        .sort((a,b) => new Date(a.date + 'T' + a.time).getTime() - new Date(b.date + 'T' + b.time).getTime())[0];

    const serviceName = services.find(s => s.id === upcoming?.serviceId)?.name;
    const staffName = staffList.find(s => s.id === upcoming?.staffId)?.name;

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pt-6 px-6 pb-20">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-5xl font-black text-gray-900 tracking-tight">Welcome, {user.name.split(' ')[0]}</h1>
                    <p className="text-gray-500 mt-2 text-lg">Your personalized beauty concierge.</p>
                </div>
                <div className="w-16 h-16 rounded-full p-1 bg-white shadow-lg border border-pink-100 cursor-pointer hover:scale-105 transition-transform" onClick={() => navigate('/client/profile')}>
                    <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}`} alt="Profile" className="w-full h-full rounded-full object-cover" />
                </div>
            </div>

            {/* Next Appointment Card */}
            <div className="bg-[#2C2430] rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl relative overflow-hidden group min-h-[300px] flex flex-col justify-center">
                {upcoming ? (
                    <div className="flex flex-col md:flex-row justify-between gap-8 relative z-10 items-center md:items-start">
                        <div className="flex flex-col justify-center text-center md:text-left">
                            <div className="inline-flex items-center self-center md:self-start gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-widest mb-6 border border-white/5">
                                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                                Next Appointment
                            </div>
                            <h2 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight leading-tight">{serviceName}</h2>
                            <div className="flex items-center justify-center md:justify-start gap-3 text-gray-400 text-lg">
                                <Scissors size={20} className="text-brand-pink"/>
                                <span>Stylist: <span className="text-white font-medium ml-1">{staffName || 'Assigned at Salon'}</span></span>
                            </div>
                        </div>
                        
                        <div className="bg-[#3F3442] rounded-[2rem] p-6 min-w-[200px] text-center flex flex-col justify-center shadow-xl border border-white/5">
                             <div className="text-6xl font-bold leading-none mb-1">{new Date(upcoming.date).getDate()}</div>
                             <div className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">{new Date(upcoming.date).toLocaleString('default', { month: 'short' }).toUpperCase()}</div>
                             <div className="bg-brand-pink text-white py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg">
                                <Clock size={16} /> {upcoming.time}
                             </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                            <Sparkles className="text-brand-pink w-10 h-10" />
                        </div>
                        <h2 className="text-3xl font-bold mb-2">No upcoming appointments</h2>
                        <p className="text-gray-400 mb-8 max-w-md">You have no scheduled visits at the moment. Book your next relaxation session today.</p>
                        <Button onClick={() => navigate('/client/book')} className="shadow-lg shadow-pink-500/20 bg-white text-[#2C2430] hover:bg-gray-100 border-none">Book Experience</Button>
                    </div>
                )}
            </div>

            {/* Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div 
                    onClick={() => navigate('/client/book')} 
                    className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex items-center justify-between group"
                >
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-pink-50 text-brand-pink rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                             <Plus size={32} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 className="font-bold text-2xl text-gray-900">New Booking</h3>
                            <p className="text-gray-400 font-medium">Schedule a visit</p>
                        </div>
                    </div>
                    <div className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 group-hover:bg-brand-pink group-hover:text-white group-hover:border-transparent transition-colors">
                        <ChevronRight size={24} />
                    </div>
                </div>
                
                <div 
                    onClick={() => navigate('/client/dashboard')} 
                    className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex items-center justify-between group"
                >
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-purple-50 text-brand-purple rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                             <History size={32} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 className="font-bold text-2xl text-gray-900">History</h3>
                            <p className="text-gray-400 font-medium">Past visits</p>
                        </div>
                    </div>
                    <div className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 group-hover:bg-brand-purple group-hover:text-white group-hover:border-transparent transition-colors">
                        <ChevronRight size={24} />
                    </div>
                </div>
            </div>
        </div>
    );
  };

  const renderBookingWizard = () => {
    const categories = ['All', ...Array.from(new Set(services.map(s => s.category)))];
    const filteredServices = services.filter(s => bookingCategory === 'All' || s.category === bookingCategory);
    
    // Filter staff based on selected service specialty
    const filteredStaff = staffList.filter(s => s.specialties.includes(selectedService?.id || 0) && s.isActive);

    return (
    <div className="animate-fade-in max-w-[1400px] mx-auto px-6 pt-8 pb-20">
      {!bookingSuccess && (
        <div className="mb-12 text-center max-w-2xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter mb-4">Design Your Visit</h1>
            <p className="text-gray-500 text-xl font-light">Select your preferences for a tailored experience.</p>
        </div>
      )}

      {bookingSuccess ? (
        <div className="text-center py-24 bg-white rounded-[3rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100 max-w-3xl mx-auto animate-scale-up relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-teal-500"></div>
          <div className="inline-flex items-center justify-center w-32 h-32 bg-green-50 text-green-500 rounded-full mb-8 animate-bounce-slow border-4 border-green-100 shadow-xl">
            <CheckCircle size={64} />
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">Booking Confirmed!</h2>
          <p className="text-gray-600 mb-12 max-w-lg mx-auto text-lg leading-relaxed">
             We've reserved your spot for <b>{selectedService?.name}</b>.
          </p>
          <div className="flex justify-center gap-6">
              <Button onClick={() => navigate('/client/dashboard')} variant="outline" size="xl" className="border-2 font-bold rounded-2xl">View Bookings</Button>
              <Button onClick={() => setView('home')} size="xl" className="shadow-xl shadow-pink-200/50 font-bold px-10 rounded-2xl">Back Home</Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Wizard Content */}
          <div className="lg:col-span-8">
             {/* 3-Step Progress Bar */}
             <div className="mb-14 flex items-center justify-center relative max-w-2xl mx-auto px-4">
                 <div className="absolute left-10 right-10 top-1/2 h-1 bg-gray-100 -z-10 rounded-full"></div>
                 <div 
                    className="absolute left-10 top-1/2 h-1 bg-gradient-to-r from-brand-pink to-brand-purple -z-10 rounded-full transition-all duration-700 ease-out" 
                    style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%', right: step === 1 ? '100%' : step === 2 ? '50%' : '0%' }}
                 ></div>
                 
                 {[1, 2, 3].map(s => (
                     <div key={s} className="flex flex-col items-center gap-3 bg-white px-4 z-10 flex-1">
                         <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold border-[3px] transition-all duration-500 shadow-sm ${step >= s ? 'border-brand-pink bg-brand-pink text-white shadow-lg shadow-pink-200 scale-110' : 'border-gray-200 bg-white text-gray-300'}`}>
                             {s}
                         </div>
                         <span className={`text-xs font-bold uppercase tracking-widest ${step >= s ? 'text-gray-900' : 'text-gray-300'}`}>
                             {s === 1 ? 'Service' : s === 2 ? 'Specialist' : 'Time'}
                         </span>
                     </div>
                 ))}
             </div>

             <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-gray-100 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] min-h-[500px] relative">
                <div className="animate-fade-in">
                    {/* Step 1: Services */}
                    {step === 1 && (
                        <div className="space-y-8">
                            {/* Category Tabs */}
                            <div className="flex overflow-x-auto pb-4 -mx-4 px-4 space-x-2 scrollbar-hide">
                                {categories.map(cat => (
                                    <button 
                                        key={cat}
                                        onClick={() => setBookingCategory(cat)}
                                        className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${bookingCategory === cat ? 'bg-brand-pink text-white shadow-lg shadow-pink-200' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {filteredServices.map(service => (
                                <div 
                                key={service.id}
                                onClick={() => setSelectedService(service)}
                                className={`cursor-pointer rounded-[2.5rem] border p-6 transition-all duration-300 hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] group relative overflow-hidden flex flex-col h-full ${selectedService?.id === service.id ? 'border-brand-pink ring-4 ring-pink-50' : 'border-gray-100 hover:border-gray-200'}`}
                                >
                                <div className="h-40 w-full rounded-3xl overflow-hidden mb-6 relative">
                                    <img src={service.image} alt={service.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    {selectedService?.id === service.id && (
                                        <div className="absolute inset-0 bg-brand-pink/20 flex items-center justify-center backdrop-blur-[1px] animate-fade-in">
                                            <div className="bg-white text-brand-pink p-2 rounded-full shadow-xl"><CheckCircle size={32} fill="currentColor" className="text-white" /></div>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{service.category}</span>
                                        <span className="text-lg font-bold text-gray-900 bg-gray-50 px-3 py-1 rounded-lg">₱{service.price}</span>
                                    </div>
                                    <h3 className={`font-bold text-xl mb-2 ${selectedService?.id === service.id ? 'text-brand-pink' : 'text-gray-900'}`}>{service.name}</h3>
                                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{service.description || 'Professional salon service designed for your needs.'}</p>
                                </div>

                                <div className="mt-auto flex items-center text-xs font-bold uppercase tracking-wide text-gray-400 gap-2 pt-4 border-t border-gray-50">
                                    <Clock size={14} className="text-brand-purple"/> {service.duration} mins
                                </div>
                                </div>
                            ))}
                            </div>
                        </div>
                    )}

                    {/* Step 2: Staff Selection */}
                    {step === 2 && (
                       <div>
                           <div className="mb-8 flex justify-between items-center">
                               <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Specialists for {selectedService?.name}</h3>
                               <p className="text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-lg font-medium">Select your preferred expert</p>
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                               {/* Filtered Staff List ONLY - Removed 'Any Available' */}
                               {filteredStaff.map(staff => (
                                   <div 
                                      key={staff.id}
                                      onClick={() => setSelectedStaff(staff)}
                                      className={`cursor-pointer rounded-[2.5rem] border-2 p-8 transition-all duration-300 flex flex-col items-center justify-center text-center gap-4 min-h-[280px] relative overflow-hidden group ${selectedStaff?.id === staff.id ? 'border-brand-pink bg-pink-50/10 shadow-xl shadow-pink-100/50' : 'border-transparent bg-gray-50 hover:bg-white hover:shadow-lg'}`}
                                   >
                                       <div className="w-28 h-28 rounded-full p-1.5 bg-white shadow-lg relative z-10">
                                           <img src={staff.image} className="w-full h-full rounded-full object-cover" alt={staff.name}/>
                                           <div className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-sm">
                                               <div className="flex items-center justify-center w-8 h-8 bg-yellow-400 text-white rounded-full text-xs font-bold">
                                                   {staff.rating}
                                               </div>
                                           </div>
                                       </div>
                                       <div className="relative z-10">
                                           <h4 className="font-bold text-xl text-gray-900">{staff.name}</h4>
                                           <p className="text-sm text-gray-500 mt-1">Specialist</p>
                                       </div>
                                       {selectedStaff?.id === staff.id && (
                                            <div className="absolute top-4 right-4 text-brand-pink animate-scale-up z-20">
                                                <CheckCircle size={28} fill="currentColor" className="text-white" />
                                            </div>
                                       )}
                                       {/* Decorative background */}
                                       <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-white to-transparent opacity-50"></div>
                                   </div>
                               ))}
                           </div>
                           {filteredStaff.length === 0 && (
                               <div className="text-center py-12 bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
                                   <p className="text-gray-500 italic mb-4">No specific specialists found for this service. Please proceed to auto-assignment.</p>
                                   <Button onClick={() => setSelectedStaff(null)} variant="outline">Assign Any Available Specialist</Button>
                               </div>
                           )}
                       </div>
                    )}
                    
                    {/* Step 3: Date & Time */}
                    {step === 3 && (
                        <div className="space-y-10">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                               <div>
                                  <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">
                                      <Calendar size={18} className="text-brand-pink"/> Pick a Date
                                  </label>
                                  
                                  <Select 
                                    options={generateDateOptions()}
                                    onChange={handleDateSelect}
                                    className="mb-4 border-2 border-gray-100 bg-gray-50/50 rounded-2xl px-4 py-3 text-gray-900 font-medium focus:ring-2 focus:ring-brand-pink"
                                  />

                                  {showCustomDatePicker && (
                                      <div className="animate-fade-in">
                                          <input 
                                            type="date" 
                                            className="w-full px-6 py-5 border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-pink-50 focus:border-brand-pink focus:outline-none bg-white text-gray-900 font-bold shadow-sm text-lg transition-all"
                                            value={selectedDate}
                                            onChange={(e) => setSelectedDate(e.target.value)}
                                            min={new Date().toISOString().split('T')[0]}
                                          />
                                      </div>
                                  )}
                                  {!showCustomDatePicker && selectedDate && (
                                      <div className="p-6 bg-green-50 border border-green-100 rounded-2xl text-center">
                                          <span className="text-green-600 font-bold text-lg">Selected: {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric'})}</span>
                                      </div>
                                  )}
                               </div>
                               
                               <div>
                                  <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">
                                      <Clock size={18} className="text-brand-pink"/> Available Slots
                                  </label>
                                  {selectedDate ? (
                                    <div className="grid grid-cols-3 gap-3">
                                       {TIME_SLOTS.map(time => (
                                          <button
                                            key={time}
                                            onClick={() => setSelectedTime(time)}
                                            className={`py-3 px-2 rounded-xl text-sm font-bold border-2 transition-all duration-200 ${selectedTime === time ? 'bg-brand-purple text-white border-brand-purple shadow-lg shadow-purple-200 transform scale-105' : 'bg-white border-gray-100 text-gray-500 hover:border-brand-purple/30 hover:text-brand-purple hover:bg-purple-50'}`}
                                          >
                                            {time}
                                          </button>
                                       ))}
                                    </div>
                                  ) : (
                                     <div className="h-32 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/30 text-gray-400 text-sm font-medium">
                                         Select a date to view slots
                                     </div>
                                  )}
                               </div>
                           </div>
                           
                           <div className="bg-blue-50/60 rounded-2xl p-6 flex items-start gap-4 border border-blue-100 text-sm text-blue-900">
                               <MapPin size={20} className="shrink-0 mt-0.5 text-blue-500" />
                               <p className="leading-relaxed">You are booking at <b>His & Her's Salon, NY</b>. Please arrive 10 minutes early.</p>
                           </div>
                        </div>
                    )}
                </div>
             </div>

             <div className="flex justify-between mt-10 px-2">
                <Button 
                  onClick={step === 1 ? () => setView('home') : handleBack} 
                  variant="ghost"
                  className="text-gray-500 hover:text-gray-900 font-bold px-8 py-4 rounded-xl hover:bg-white"
                  icon={ChevronLeft}
                >
                   {step === 1 ? 'Cancel' : 'Back'}
                </Button>
                {step < 3 && (
                    <Button 
                        onClick={handleNext} 
                        disabled={step === 1 ? !selectedService : false} 
                        size="lg"
                        className="bg-brand-pink hover:bg-pink-600 shadow-xl shadow-pink-200 px-10 py-4 rounded-2xl font-bold text-lg"
                    >
                       Next Step <ChevronRight size={20} className="ml-2"/>
                    </Button>
                )}
             </div>
          </div>

          {/* Right: Sticky Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 animate-slide-up">
            <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] border border-white/50 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden relative">
               <div className="bg-gray-900 p-8 text-white">
                   <h3 className="font-bold text-xl flex items-center gap-2"><Sparkles size={20} className="text-yellow-300"/> Booking Summary</h3>
                   <p className="text-gray-400 text-sm mt-1">Review your selection</p>
               </div>
               
               <div className="p-8 space-y-8 text-sm">
                  <div className="flex justify-between items-center pb-4 border-b border-gray-100 border-dashed">
                     <span className="text-gray-500 font-medium">Service</span>
                     <span className="font-bold text-gray-900 text-right text-base">{selectedService?.name || '-'}</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b border-gray-100 border-dashed">
                     <span className="text-gray-500 font-medium">Specialist</span>
                     <span className="font-bold text-gray-900 text-right text-base">
                         {step >= 2 ? (selectedStaff ? selectedStaff.name : 'Auto-Assigned') : '-'}
                     </span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b border-gray-100 border-dashed">
                     <span className="text-gray-500 font-medium">Date</span>
                     <span className="font-bold text-gray-900 text-right">{selectedDate || '-'}</span>
                  </div>
                   <div className="flex justify-between items-center pb-4 border-b border-gray-100 border-dashed">
                     <span className="text-gray-500 font-medium">Time</span>
                     <span className="font-bold text-gray-900 text-right">{selectedTime || '-'}</span>
                  </div>
                  
                  <div className="pt-2 flex justify-between items-end">
                     <span className="text-gray-900 font-bold text-lg">Total</span>
                     <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-pink to-brand-purple tracking-tighter">₱{selectedService?.price.toFixed(2) || '0.00'}</span>
                  </div>
                  
                  {step === 3 && (
                       <Button 
                            onClick={handleConfirmBooking} 
                            disabled={submitting || !selectedDate || !selectedTime} 
                            className="w-full mt-6 py-5 bg-gradient-to-r from-brand-pink to-brand-purple hover:from-pink-600 hover:to-purple-600 border-none shadow-xl shadow-pink-200/50 transition-all transform hover:scale-[1.02] rounded-2xl font-bold text-lg"
                        >
                           {submitting ? 'Processing...' : 'Confirm Appointment'}
                       </Button>
                  )}
               </div>
            </div>
          </div>
      </div>

      {/* Success Modal */}
      <Modal isOpen={bookingSuccess} onClose={() => { resetBookingState(); setView('home'); }} title="">
          <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-green-50 text-green-500 rounded-full mb-6 animate-bounce-slow border-4 border-green-100 shadow-xl">
                  <CheckCircle size={48} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Booking Confirmed!</h2>
              <p className="text-gray-600 mb-8 max-w-sm mx-auto text-base leading-relaxed">
                  We've reserved your spot for <b>{selectedService?.name}</b>.
              </p>
              <div className="flex flex-col gap-3">
                  <Button onClick={() => navigate('/client/dashboard')} variant="outline" size="lg" className="border-2 font-bold rounded-xl w-full justify-center">View Bookings</Button>
                  <Button onClick={() => { resetBookingState(); setView('home'); }} size="lg" className="shadow-xl shadow-pink-200/50 font-bold rounded-xl w-full justify-center">Back Home</Button>
              </div>
          </div>
      </Modal>
    </div>
  );
  };

  const renderHistory = () => {
    const filteredApts = appointments.filter(apt => {
        const aptDate = new Date(apt.date);
        const today = new Date();
        today.setHours(0,0,0,0);
        const isPast = aptDate < today;
        const matchesTab = aptTab === 'upcoming' ? !isPast : isPast;
        const service = services.find(s => s.id === apt.serviceId);
        const matchesSearch = service?.name.toLowerCase().includes(aptSearch.toLowerCase());
        return matchesTab && matchesSearch;
    });

    return (
      <div className="space-y-10 animate-fade-in max-w-6xl mx-auto pt-8 px-6 pb-20">
         <div className="flex flex-col md:flex-row justify-between items-end gap-6">
            <div>
                <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">My Appointments</h1>
                <p className="text-gray-500 mt-2 text-lg">Track your past and future visits.</p>
            </div>
            <Button onClick={() => navigate('/client/book')} icon={Plus} size="lg" className="bg-brand-pink hover:bg-pink-600 shadow-xl shadow-pink-200 text-white rounded-2xl font-bold px-8">New Booking</Button>
         </div>

         <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
            {/* Custom Tabs */}
            <div className="flex border-b border-gray-100 bg-gray-50/50">
                <button 
                    onClick={() => setAptTab('upcoming')} 
                    className={`flex-1 py-6 text-sm font-bold uppercase tracking-wider transition-all relative ${aptTab === 'upcoming' ? 'text-brand-pink bg-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    Upcoming
                    {aptTab === 'upcoming' && <div className="absolute top-0 left-0 w-full h-1 bg-brand-pink"></div>}
                </button>
                <button 
                    onClick={() => setAptTab('past')} 
                    className={`flex-1 py-6 text-sm font-bold uppercase tracking-wider transition-all relative ${aptTab === 'past' ? 'text-brand-pink bg-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    Past History
                    {aptTab === 'past' && <div className="absolute top-0 left-0 w-full h-1 bg-brand-pink"></div>}
                </button>
            </div>

            <div className="p-8 md:p-10">
                <div className="relative mb-8 max-w-md">
                    <Search className="absolute left-5 top-4 text-gray-400" size={20} />
                    <input 
                        placeholder="Search appointments..." 
                        className="w-full pl-14 pr-6 py-3.5 border border-gray-200 rounded-2xl bg-gray-50 text-gray-900 focus:bg-white focus:outline-brand-pink focus:ring-4 focus:ring-pink-50 transition-all text-sm font-medium"
                        value={aptSearch}
                        onChange={e => setAptSearch(e.target.value)}
                    />
                </div>

                <div className="space-y-6">
                    {filteredApts.length === 0 && (
                        <div className="text-center py-24">
                            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300 border border-dashed border-gray-200">
                                <History size={40} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">No appointments found</h3>
                            <p className="text-gray-500 mt-2 mb-8">You don't have any bookings matching criteria.</p>
                            {aptTab === 'upcoming' && <Button onClick={() => navigate('/client/book')} variant="outline" size="lg" className="rounded-xl font-bold">Book your first visit</Button>}
                        </div>
                    )}
                    
                    {filteredApts.map(apt => {
                    const service = services.find(s => s.id === apt.serviceId);
                    const staff = staffList.find(s => s.id === apt.staffId);
                    const dateObj = new Date(apt.date);
                    const month = dateObj.toLocaleString('default', { month: 'short' }).toUpperCase();
                    const day = dateObj.getDate();

                    return (
                        <div key={apt.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-gray-200/50 hover:-translate-y-1 transition-all duration-300 flex flex-col md:flex-row overflow-hidden group">
                            {/* Date Badge */}
                            <div className={`w-full md:w-36 flex flex-row md:flex-col items-center justify-between md:justify-center border-b md:border-b-0 md:border-r border-gray-100 p-6 ${aptTab === 'upcoming' ? 'bg-gradient-to-br from-pink-50 to-white text-brand-pink' : 'bg-gray-50 text-gray-400'}`}>
                                <div className="flex flex-col items-center">
                                    <span className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">{month}</span>
                                    <span className="text-4xl md:text-5xl font-black tracking-tighter">{day}</span>
                                </div>
                                <div className="md:hidden">
                                    <Badge color={apt.status === 'Confirmed' ? 'green' : apt.status === 'Completed' ? 'blue' : apt.status === 'Pending' ? 'yellow' : 'red'}>{apt.status}</Badge>
                                </div>
                            </div>

                            {/* Details */}
                            <div className="p-8 flex-1 flex flex-col justify-center">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                                    <h4 className="font-bold text-2xl text-gray-900 group-hover:text-brand-pink transition-colors">{service?.name || 'Service'}</h4>
                                    <span className="font-bold text-gray-900 bg-gray-50 px-4 py-1.5 rounded-lg text-sm mt-2 md:mt-0 border border-gray-100">₱{apt.price}</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-gray-500 font-medium">
                                    <span className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-1.5 rounded-full"><Clock size={16} className="text-brand-purple"/> {apt.time}</span>
                                    <span className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-1.5 rounded-full"><UserIcon size={16} className="text-brand-purple"/> {staff?.name || 'Auto-assigned'}</span>
                                    <span className="text-gray-300 font-mono text-xs pl-2">#{String(apt.id).slice(-4)}</span>
                                </div>
                            </div>

                            {/* Actions (Desktop) */}
                            <div className="hidden md:flex p-6 flex-col items-end justify-center gap-4 min-w-[180px] bg-gray-50/40">
                                <Badge color={apt.status === 'Confirmed' ? 'green' : apt.status === 'Completed' ? 'blue' : apt.status === 'Pending' ? 'yellow' : 'red'}>
                                    {apt.status}
                                </Badge>
                                {aptTab === 'upcoming' && ['Pending', 'Confirmed'].includes(apt.status) && (
                                    <Button 
                                        size="sm" 
                                        variant="white" 
                                        className="w-full text-xs font-bold text-red-500 border-red-200 hover:bg-red-50 hover:border-red-300 transition-all shadow-sm" 
                                        onClick={() => handleCancelAppointment(apt.id)}
                                    >
                                        <XCircle size={12} className="mr-2" /> Cancel
                                    </Button>
                                )}
                                {aptTab === 'past' && (
                                    <Button size="sm" variant="outline" className="w-full text-xs font-bold border-gray-300 hover:border-brand-pink hover:text-brand-pink transition-all shadow-sm" onClick={() => handleRebook(apt)}>
                                        <RotateCcw size={12} className="mr-2" /> Book Again
                                    </Button>
                                )}
                                {apt.status === AppointmentStatus.COMPLETED && !apt.review && (
                                    <Button size="sm" variant="white" className="w-full text-xs font-bold text-brand-purple hover:bg-brand-purple hover:text-white border-purple-200 transition-all shadow-sm" onClick={() => openReviewModal(apt.id)}>
                                        <Star size={12} className="mr-2" /> Write Review
                                    </Button>
                                )}
                                {apt.status === AppointmentStatus.COMPLETED && apt.review && (
                                    <div className="flex flex-col items-end">
                                        <div className="text-yellow-400 text-sm flex gap-0.5 drop-shadow-sm mb-1">{'★'.repeat(apt.review.rating)}</div>
                                        <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold bg-white px-2 py-0.5 rounded border border-gray-100">Reviewed</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                    })}
                </div>
            </div>
         </div>

         {/* Review Modal */}
         <Modal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title="Rate your Experience">
             <form onSubmit={submitReview} className="space-y-6 p-2">
                 <div className="text-center py-6 bg-gray-50 rounded-2xl mb-4 border border-gray-100">
                     <p className="text-gray-500 mb-4 font-bold uppercase tracking-wide text-xs">How was your service?</p>
                     <div className="flex justify-center gap-3">
                         {[1, 2, 3, 4, 5].map(star => (
                             <button 
                                key={star} 
                                type="button" 
                                onClick={() => setReviewForm({...reviewForm, rating: star})}
                                className={`text-5xl transition-all duration-200 focus:outline-none transform hover:scale-110 ${star <= reviewForm.rating ? 'text-yellow-400 drop-shadow-md' : 'text-gray-200 hover:text-yellow-200'}`}
                             >
                                 ★
                             </button>
                         ))}
                     </div>
                 </div>
                 <div>
                     <label className="block text-sm font-bold text-gray-700 mb-2">Write a Review</label>
                     <textarea 
                        className="w-full border border-gray-200 rounded-2xl p-4 text-sm focus:outline-brand-pink bg-white text-gray-900 resize-none shadow-sm focus:ring-4 focus:ring-pink-50 transition-all" 
                        rows={4}
                        placeholder="Tell us what you liked..."
                        value={reviewForm.comment}
                        onChange={e => setReviewForm({...reviewForm, comment: e.target.value})}
                        required
                     ></textarea>
                 </div>
                 <div className="flex justify-end pt-2 gap-3">
                     <Button type="button" variant="ghost" onClick={() => setReviewModalOpen(false)} className="text-gray-500">Cancel</Button>
                     <Button type="submit" className="shadow-lg shadow-pink-200">Submit Feedback</Button>
                 </div>
             </form>
         </Modal>
      </div>
    );
  };

  const renderProfile = () => (
    <div className="animate-fade-in pt-8 max-w-3xl mx-auto px-4 pb-20">
        <h2 className="text-4xl font-extrabold text-gray-900 mb-8 text-center tracking-tight">Account Settings</h2>
        
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
            <div className="h-40 bg-gradient-to-r from-pink-500 to-purple-600 relative">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute -bottom-1 left-0 w-full h-12 bg-white rounded-t-[50%]"></div>
            </div>
            
            <div className="px-8 md:px-16 pb-16">
                <div className="relative -mt-24 mb-10 flex flex-col items-center">
                    <div className="w-36 h-36 rounded-full p-1.5 bg-white shadow-2xl">
                        <div className={`w-full h-full rounded-full flex items-center justify-center text-white text-5xl font-bold overflow-hidden ${user.id % 2 === 0 ? 'bg-gray-800' : 'bg-brand-purple'} relative cursor-pointer group`} onClick={() => fileInputRef.current?.click()}>
                            {clientProfile.avatar ? <img src={clientProfile.avatar} className="w-full h-full object-cover" alt="Profile"/> : user.name.substring(0,2).toUpperCase()}
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <UploadCloud size={32} />
                            </div>
                        </div>
                        <input type="file" ref={fileInputRef} onChange={handleProfileImageUpload} className="hidden" accept="image/*"/>
                    </div>
                    <div className="text-center mt-6">
                        <h3 className="text-3xl font-bold text-gray-900">{user.name}</h3>
                        <div className="inline-flex items-center gap-2 mt-2 px-4 py-1.5 bg-yellow-50 border border-yellow-100 rounded-full text-xs font-bold text-yellow-600 uppercase tracking-wide">
                            <Star size={12} className="fill-current"/> Valued Client
                        </div>
                    </div>
                </div>

                <form className="space-y-8" onSubmit={handleSaveProfile}>
                    <div className="grid grid-cols-1 gap-8">
                        <div className="space-y-6">
                            <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-3 text-lg flex items-center gap-2"><UserIcon size={20} className="text-brand-pink"/> Personal Details</h4>
                            <Input label="Full Name" defaultValue={clientProfile.name} onChange={(e) => setClientProfile({...clientProfile, name: e.target.value})} icon={UserIcon} className="text-lg" />
                            <Input 
                                label="Email Address" 
                                defaultValue={user.email} 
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

  if (loading) return <div className="flex items-center justify-center h-screen text-brand-pink animate-pulse font-bold text-xl">Loading Experience...</div>;

  return (
    <div className="min-h-full pb-10 bg-gray-50/30">
      {view === 'home' && renderHome()}
      {view === 'book' && renderBookingWizard()}
      {view === 'history' && renderHistory()}
      {view === 'profile' && renderProfile()}
    </div>
  );
};
