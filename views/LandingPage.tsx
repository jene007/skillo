
import React, { useState } from 'react';
import { User, UserRole, Worker } from '../types';

interface LandingPageProps {
  onLogin: (user: User) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  const [view, setView] = useState<'selection' | 'auth'>('selection');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [adminKey, setAdminKey] = useState('');

  const roles = [
    {
      role: UserRole.CUSTOMER,
      title: 'I need a Repair',
      desc: 'Connect with verified professionals in your neighborhood.',
      color: 'blue',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    {
      role: UserRole.WORKER,
      title: 'I am a Professional',
      desc: 'Verify your identity and find local service requests.',
      color: 'emerald',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      role: UserRole.ADMIN,
      title: 'Administrator',
      desc: 'Secure portal for user management and verification.',
      color: 'rose',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      )
    }
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setView('auth');
    setAuthMode('login');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedRole === UserRole.CUSTOMER) {
      onLogin({
        id: `c_${email || Date.now()}`,
        name: name || email.split('@')[0] || 'Customer',
        email: email || 'customer@example.com',
        role: UserRole.CUSTOMER,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email || 'customer'}`,
        walletBalance: 0
      });
    } else if (selectedRole === UserRole.WORKER) {
      if (!aadhaar || aadhaar.length !== 12) {
        alert("Please enter a valid 12-digit Aadhaar ID to continue.");
        return;
      }
      onLogin({
        id: `w_${aadhaar}`,
        name: name || '',
        email: email || `worker_${aadhaar}@example.com`,
        role: UserRole.WORKER,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${aadhaar}`,
        walletBalance: 0,
        weeklyEarnings: 0,
        skills: [],
        rating: 5.0,
        verified: false,
        registrationComplete: false,
        location: { lat: 12.9716, lng: 77.5946 },
        jobsDone: 0,
        aadhaarId: aadhaar
      } as any);
    } else if (selectedRole === UserRole.ADMIN) {
      onLogin({
        id: 'admin',
        name: name || 'Super Admin',
        email: email || 'admin@skillo.com',
        role: UserRole.ADMIN,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
        walletBalance: 0
      });
    }
  };

  const activeRoleData = roles.find(r => r.role === selectedRole);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      {view === 'selection' ? (
        <div className="w-full flex flex-col items-center animate-in fade-in zoom-in duration-300">
          <div className="max-w-4xl w-full text-center mb-12">
            <h1 className="text-6xl font-black text-blue-600 mb-4 tracking-tighter">Skillo</h1>
            <p className="text-xl text-slate-500 font-medium">Verified local household repair marketplace.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
            {roles.map((item) => (
              <button
                key={item.role}
                onClick={() => handleRoleSelect(item.role)}
                className="group bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200 hover:border-blue-400 hover:shadow-2xl transition-all text-left flex flex-col items-center text-center"
              >
                <div className={`bg-slate-50 p-6 rounded-[2rem] mb-8 group-hover:scale-110 transition-transform text-${item.color}-600 shadow-inner`}>
                  {item.icon}
                </div>
                <h3 className="text-2xl font-black text-slate-800 mb-3">{item.title}</h3>
                <p className="text-slate-400 mb-8 leading-relaxed font-medium text-sm">{item.desc}</p>
                <div className="mt-auto w-full bg-slate-900 text-white py-4 rounded-2xl font-bold transition-all uppercase tracking-widest text-[10px]">
                  Select Portal
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="max-w-md w-full animate-in slide-in-from-bottom-8 fade-in duration-400">
          <button 
            onClick={() => setView('selection')}
            className="flex items-center gap-2 text-slate-400 hover:text-slate-800 mb-8 font-bold transition-colors text-xs uppercase tracking-widest group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
            Change Role
          </button>

          <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-100">
            <div className={`bg-${activeRoleData?.color}-50 w-20 h-20 rounded-[2rem] flex items-center justify-center mb-8 text-${activeRoleData?.color}-600 shadow-inner`}>
              {activeRoleData?.icon}
            </div>
            
            <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">
              {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-slate-400 mb-8 font-medium text-sm">
              {activeRoleData?.title} Portal • {authMode === 'login' ? 'Log in to continue' : 'Join our network today'}
            </p>

            <form onSubmit={handleAuthSubmit} className="space-y-5">
              {/* Common field for Signup: Name */}
              {authMode === 'signup' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Legal Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Enter your name"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-100 transition-all outline-none font-semibold text-slate-800"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              {/* Email - Used by Customer & Admin */}
              {(selectedRole === UserRole.CUSTOMER || selectedRole === UserRole.ADMIN) && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                  <input 
                    type="email" 
                    required
                    placeholder="john@example.com"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-100 transition-all outline-none font-semibold text-slate-800"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              )}

              {/* Password - Used by Customer & Admin */}
              {(selectedRole === UserRole.CUSTOMER || selectedRole === UserRole.ADMIN) && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-100 transition-all outline-none font-semibold text-slate-800"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}

              {/* Aadhaar - Exclusive to Worker Signup/Login */}
              {selectedRole === UserRole.WORKER && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">12-Digit Aadhaar Number</label>
                  <input 
                    type="text" 
                    required
                    maxLength={12}
                    placeholder="1234 5678 9012"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 transition-all outline-none font-mono font-bold text-emerald-800"
                    value={aadhaar}
                    onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              )}

              {/* Admin Special Key for Signup */}
              {selectedRole === UserRole.ADMIN && authMode === 'signup' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Platform Admin Invite Code</label>
                  <input 
                    type="password" 
                    required
                    placeholder="XXXX-XXXX-XXXX"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-rose-100 transition-all outline-none font-mono font-bold"
                  />
                </div>
              )}

              <button 
                type="submit"
                className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl bg-${activeRoleData?.color}-600 text-white hover:bg-${activeRoleData?.color}-700 shadow-${activeRoleData?.color}-200 mt-4 active:scale-95`}
              >
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>

              <div className="pt-6 border-t border-slate-100 mt-6 text-center">
                <button 
                  type="button"
                  onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                  className="text-slate-400 hover:text-blue-600 text-sm font-bold transition-colors"
                >
                  {authMode === 'login' ? "Don't have an account? Sign up" : "Already have an account? Log in"}
                </button>
              </div>
            </form>
          </div>

          {selectedRole === UserRole.WORKER && (
             <div className="mt-8 bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 flex gap-4 items-start">
                <div className="bg-emerald-200 p-2 rounded-xl text-emerald-700">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-xs text-emerald-800 font-semibold leading-relaxed">
                  Aadhaar verification is mandatory. By continuing, you agree to periodic identity audits and safety checks during service delivery.
                </p>
             </div>
          )}
        </div>
      )}

      <div className="mt-16 text-slate-300 text-[10px] text-center font-black uppercase tracking-[0.3em]">
        FixIt Marketplace • Secure Infrastructure • Verified Repairs Only
      </div>
    </div>
  );
};

export default LandingPage;
