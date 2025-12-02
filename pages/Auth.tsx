import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Card, Button, Input } from '../components/UI';
import { api } from '../services/api';
import { Role } from '../types';
import { Eye, EyeOff } from 'lucide-react';

interface AuthProps {
  onLogin: (user: any) => void;
}

export const AuthPage: React.FC<AuthProps> = ({ onLogin }) => {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(location.state?.mode !== 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const user = await api.login(email, password);
        if (user) {
          onLogin(user);
        } else {
          setError('Invalid email or password. Try admin@salon.com, john@salon.com, or client@gmail.com');
        }
      } else {
        // Mock registration for now
        setTimeout(() => {
          const newUser = {
            id: Math.floor(Math.random() * 1000),
            name: 'New Client',
            email,
            role: Role.CLIENT,
            avatar: 'https://picsum.photos/200'
          };
          onLogin(newUser);
        }, 1000);
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-bg to-pink-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white shadow-md mb-4">
             <span className="text-3xl">✂️</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800">His & Her's Salon</h1>
          <p className="text-gray-600 mt-2">Experience luxury and style.</p>
        </div>

        <Card className="shadow-xl">
          <h2 className="text-2xl font-semibold text-center mb-6 text-brand-purple">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <Input label="Full Name" placeholder="John Doe" required />
            )}
            
            <Input 
              label="Email Address" 
              type="email" 
              placeholder="you@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
            
            <Input 
              label="Password" 
              type={showPassword ? "text" : "password"}
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              suffix={
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="focus:outline-none text-gray-400 hover:text-brand-pink transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              }
            />

            {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">{error}</div>}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="font-semibold text-brand-pink hover:underline focus:outline-none"
              >
                {isLogin ? 'Sign Up' : 'Login'}
              </button>
            </p>
          </div>
        </Card>
        
        <div className="mt-8 text-center text-xs text-gray-500">
          <p>Demo Credentials:</p>
          <p>Admin: admin@salon.com</p>
          <p>Staff: john@salon.com</p>
          <p>Client: client@gmail.com</p>
        </div>
      </div>
    </div>
  );
};