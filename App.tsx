
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { User, UserRole, Worker } from './types';
import LandingPage from './views/LandingPage';
import CustomerDashboard from './views/CustomerDashboard';
import WorkerDashboard from './views/WorkerDashboard';
import AdminDashboard from './views/AdminDashboard';
import Navbar from './components/Navbar';
import { MOCK_WORKERS } from './constants';
import SkilloSplash from './views/SkilloSplash';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Sync users
    const savedUser = localStorage.getItem('fixit_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    
    // Sync worker data across roles
    const savedWorkers = localStorage.getItem('fixit_workers');
    if (savedWorkers) {
      setWorkers(JSON.parse(savedWorkers));
    } else {
      setWorkers(MOCK_WORKERS as any);
      localStorage.setItem('fixit_workers', JSON.stringify(MOCK_WORKERS));
    }
    
    setIsAuthLoading(false);
    
    // Hide splash after animation completes
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3800); // 3400ms animation + 400ms buffer
    
    return () => clearTimeout(timer);
  }, []);

  const login = (user: User) => {
    // If worker logs in, ensure we use their updated state from the "database"
    if (user.role === UserRole.WORKER) {
      const latestWorker = workers.find(w => w.id === user.id);
      if (latestWorker) {
        user = { ...user, ...latestWorker };
      }
    }
    setCurrentUser(user);
    localStorage.setItem('fixit_user', JSON.stringify(user));
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('fixit_user');
  };

  const updateGlobalWorkers = (newWorkers: Worker[]) => {
    setWorkers(newWorkers);
    localStorage.setItem('fixit_workers', JSON.stringify(newWorkers));
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (showSplash) {
    return <SkilloSplash />;
  }

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col">
        <style>{`
          @keyframes cinematicFadeIn {
            0% {
              opacity: 0;
              transform: scale(0.95) translateY(20px);
              filter: blur(8px);
            }
            100% {
              opacity: 1;
              transform: scale(1) translateY(0);
              filter: blur(0px);
            }
          }
          .cinematic-enter {
            animation: cinematicFadeIn 1400ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        `}</style>
        <div className="cinematic-enter">
          {currentUser && <Navbar user={currentUser} onLogout={logout} />}
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/skillo" element={<SkilloSplash />} />
              <Route 
                path="/" 
                element={
                  currentUser ? (
                    currentUser.role === UserRole.ADMIN ? <Navigate to="/admin" /> :
                    currentUser.role === UserRole.WORKER ? <Navigate to="/worker" /> :
                    <Navigate to="/customer" />
                  ) : <LandingPage onLogin={login} />
                } 
              />
              <Route 
                path="/customer/*" 
                element={
                  currentUser?.role === UserRole.CUSTOMER ? (
                    <CustomerDashboard 
                      user={currentUser} 
                      setUser={setCurrentUser} 
                      allWorkers={workers}
                      onUpdateWorkers={updateGlobalWorkers}
                    />
                  ) : <Navigate to="/" />
                } 
              />
              <Route 
                path="/worker/*" 
                element={
                  currentUser?.role === UserRole.WORKER ? (
                    <WorkerDashboard 
                      user={workers.find(w => w.id === currentUser.id) || currentUser as Worker} 
                      setUser={(updated) => {
                        const updatedList = workers.map(w => w.id === updated.id ? updated : w);
                        updateGlobalWorkers(updatedList as Worker[]);
                        setCurrentUser(updated);
                      }} 
                    />
                  ) : <Navigate to="/" />
                } 
              />
              <Route 
                path="/admin/*" 
                element={
                  currentUser?.role === UserRole.ADMIN ? (
                    <AdminDashboard user={currentUser} workers={workers} />
                  ) : <Navigate to="/" />
                } 
              />
            </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;
