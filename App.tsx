
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthPage } from './pages/Auth';
import { AdminDashboard } from './pages/Admin';
import { StaffDashboard } from './pages/Staff';
import { ClientDashboard } from './pages/Client';
import { LandingPage } from './pages/Landing';
import { User, Role } from './types';
import { LogOut, LayoutDashboard, Calendar, Settings, User as UserIcon, Menu, X, Scissors, Users, BookOpen, DollarSign, PlusCircle } from 'lucide-react';

// --- Layout Component ---
const Layout: React.FC<{ children: React.ReactNode; user: User; onLogout: () => void }> = ({ children, user, onLogout }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Define navigation items based on role
  const getNavItems = () => {
    switch (user.role) {
      case Role.ADMIN:
        return [
          { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
          { name: 'Services', path: '/admin/services', icon: Scissors },
          { name: 'Staff', path: '/admin/staff', icon: UserIcon },
          { name: 'Clients', path: '/admin/clients', icon: Users },
          { name: 'Bookings', path: '/admin/bookings', icon: BookOpen },
          { name: 'Profile', path: '/admin/profile', icon: Settings },
        ];
      case Role.STAFF:
        return [
          { name: 'Dashboard', path: '/staff', icon: LayoutDashboard },
          { name: 'Bookings', path: '/staff/bookings', icon: BookOpen },
          { name: 'Schedule', path: '/staff/schedule', icon: Calendar },
          { name: 'Earnings', path: '/staff/earnings', icon: DollarSign },
          { name: 'Profile', path: '/staff/profile', icon: UserIcon },
        ];
      case Role.CLIENT:
        return [
          { name: 'Home', path: '/client', icon: LayoutDashboard },
          { name: 'Book Now', path: '/client/book', icon: Scissors },
          { name: 'My Appointments', path: '/client/dashboard', icon: Calendar },
          { name: 'Profile', path: '/client/profile', icon: UserIcon },
        ];
      default: return [];
    }
  };

  // Helper to determine if a nav item is active
  const isItemActive = (path: string) => {
    if (location.pathname === path) return true;
    if (path === '/admin' && location.pathname === '/admin') return true;
    if (path === '/staff' && location.pathname === '/staff') return true;
    if (path === '/client' && location.pathname === '/client') return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-brand-bg flex font-sans">
      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:sticky top-0 h-screen w-64 bg-white shadow-xl z-30 transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 flex flex-col`}>
        <div className="p-6 flex items-center justify-between border-b border-gray-50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-pink/10 text-brand-pink rounded-lg flex items-center justify-center font-bold border border-brand-pink/20">
              <Scissors size={18} />
            </div>
            <span className="font-bold text-xl tracking-tight text-brand-pink">His & Her's</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-500"><X /></button>
        </div>

        <nav className="mt-6 px-4 space-y-1 flex-1">
          {getNavItems().map((item) => {
            const active = isItemActive(item.path);
            return (
              <div 
                key={item.name}
                className={`flex items-center px-4 py-3 rounded-lg transition-all cursor-pointer group mb-1 ${
                   active ? 'text-brand-pink bg-pink-50 font-semibold shadow-sm ring-1 ring-pink-100' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
                onClick={() => { 
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
              >
                <item.icon size={20} className={`mr-3 transition-colors ${active ? 'text-brand-pink' : 'text-gray-400 group-hover:text-gray-600'}`} />
                <span className="font-medium">{item.name}</span>
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
           <div className="flex items-center mb-4 bg-white p-2 rounded-lg border border-gray-100 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-brand-purple flex items-center justify-center text-white font-bold text-sm">
                {user.name.charAt(0)}
              </div>
              <div className="ml-3 overflow-hidden">
                 <p className="text-sm font-bold text-gray-800 truncate">{user.name}</p>
                 <p className="text-xs text-gray-500 uppercase">{user.role}</p>
              </div>
           </div>
           <button onClick={onLogout} className="w-full flex items-center justify-center px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100">
             <LogOut size={16} className="mr-2" /> Sign Out
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gray-50/30">
         <header className="bg-white shadow-sm border-b border-gray-100 md:hidden flex items-center justify-between p-4 sticky top-0 z-20">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-600"><Menu /></button>
            <span className="font-bold text-brand-pink">His & Her's Salon</span>
            <div className="w-8" /> {/* Spacer */}
         </header>
         <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
            {children}
         </div>
      </main>
    </div>
  );
};

// Re-export Button locally for Layout to use if needed
import { Button } from './components/UI';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  // Load user from localStorage on mount (mock persistence)
  useEffect(() => {
    const storedUser = localStorage.getItem('salon_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('salon_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('salon_user');
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          !user ? <LandingPage /> : <Navigate to={`/${user.role}`} replace />
        } />
        
        <Route path="/auth" element={
          !user ? <AuthPage onLogin={handleLogin} /> : <Navigate to={`/${user.role}`} replace />
        } />

        <Route path="/admin/*" element={
          user?.role === Role.ADMIN ? (
            <Layout user={user} onLogout={handleLogout}>
              <AdminDashboard />
            </Layout>
          ) : <Navigate to="/auth" replace />
        } />

        <Route path="/staff/*" element={
          user?.role === Role.STAFF ? (
            <Layout user={user} onLogout={handleLogout}>
              <StaffDashboard user={user} />
            </Layout>
          ) : <Navigate to="/auth" replace />
        } />

        <Route path="/client/*" element={
          user?.role === Role.CLIENT ? (
            <Layout user={user} onLogout={handleLogout}>
              <ClientDashboard user={user} />
            </Layout>
          ) : <Navigate to="/auth" replace />
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
