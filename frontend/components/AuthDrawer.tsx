'use client';

import { useState } from 'react';
import { useStore } from '../store/useStore';
import { X, Mail, Lock, User, GraduationCap } from 'lucide-react';
import axios from 'axios';
import { getApiUrl } from '../lib/api';

interface AuthDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthDrawer({ isOpen, onClose }: AuthDrawerProps) {
  const { setAuth } = useStore();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [category, setCategory] = useState('mdcat');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (activeTab === 'login') {
        const response = await axios.post(getApiUrl('/api/auth/login'), {
          email,
          password
        });
        const { token, user } = response.data;
        setAuth(token, user);
        onClose();
      } else {
        const response = await axios.post(getApiUrl('/api/auth/register'), {
          name,
          email,
          password,
          category
        });
        const { token, user } = response.data;
        setAuth(token, user);
        onClose();
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      alert(err.response?.data?.error || 'Authentication failed. Please verify credentials and ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop overlay */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Slide-over panel container */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md transform transition-all duration-300 ease-in-out">
          <div className="h-full flex flex-col bg-white shadow-2xl overflow-y-scroll border-l border-gray-100">
            
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-emerald-500" />
                <span className="font-bold text-gray-900 text-base">EduNest Portal</span>
              </div>
              <button 
                onClick={onClose}
                className="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tab selection */}
            <div className="px-6 pt-6">
              <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-lg text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('login')}
                  className={`py-2 rounded-md text-center transition ${
                    activeTab === 'login' 
                      ? 'bg-white text-gray-900 shadow' 
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Log In
                </button>
                <button
                  onClick={() => setActiveTab('register')}
                  className={`py-2 rounded-md text-center transition ${
                    activeTab === 'register' 
                      ? 'bg-white text-gray-900 shadow' 
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Register
                </button>
              </div>
            </div>

            {/* Content Form */}
            <div className="flex-1 p-6 flex flex-col justify-between">
              <form onSubmit={handleSubmit} className="space-y-5">
                {activeTab === 'register' && (
                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-600 font-semibold uppercase tracking-wider block">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Haram Fatima"
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs text-gray-600 font-semibold uppercase tracking-wider block">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@edunest.edu.pk"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-gray-600 font-semibold uppercase tracking-wider block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                      required
                    />
                  </div>
                </div>

                {activeTab === 'register' && (
                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-600 font-semibold uppercase tracking-wider block">Exam Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                    >
                      <option value="mdcat">MDCAT Prep (Pre-Medical)</option>
                      <option value="fsc">FSc Prep (Pre-Engineering)</option>
                      <option value="css">CSS Exam (Civil Services)</option>
                      <option value="tech">Tech & Coding (Freelancing)</option>
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 mt-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-semibold transition hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 shadow-md shadow-emerald-500/10"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Please wait...
                    </>
                  ) : activeTab === 'login' ? (
                    'Log In'
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <div className="mt-8 text-center text-[10px] text-gray-400 leading-relaxed">
                By accessing EduNest, you agree to our standard academic terms and code of student integrity.
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
export default AuthDrawer;
