
import React, { useState } from 'react';
import { User, Worker, JobStatus } from '../types';
import { SERVICES, ADMIN_COMMISSION_PERCENT } from '../constants';
import WalletCard from '../components/WalletCard';
import { getRepairEstimate } from '../services/geminiService';

interface CustomerDashboardProps {
  user: User;
  setUser: (user: User) => void;
  allWorkers: Worker[];
  onUpdateWorkers: (workers: Worker[]) => void;
}

const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ user, setUser, allWorkers, onUpdateWorkers }) => {
  const [selectedService, setSelectedService] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [description, setDescription] = useState('');
  const [isEstimating, setIsEstimating] = useState(false);
  const [estimate, setEstimate] = useState<any>(null);
  const [hiringId, setHiringId] = useState<string | null>(null);
  const [hiredWorker, setHiredWorker] = useState<Worker | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{sender: 'customer' | 'worker', text: string, time: string}>>([]);
  const [messageInput, setMessageInput] = useState('');
  
  // Customer Service Chat
  const [isSupportChatOpen, setIsSupportChatOpen] = useState(false);
  const [supportMessages, setSupportMessages] = useState<Array<{sender: 'customer' | 'support', text: string, time: string}>>([
    {
      sender: 'support',
      text: 'Hello! Welcome to Skillo Customer Support. How can I help you today?',
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [supportMessageInput, setSupportMessageInput] = useState('');

  const formatCurrency = (val: number) => val.toLocaleString('en-IN');

  const handleSendSupportMessage = () => {
    if (!supportMessageInput.trim()) return;
    
    const newMessage = {
      sender: 'customer' as const,
      text: supportMessageInput,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    
    setSupportMessages([...supportMessages, newMessage]);
    setSupportMessageInput('');
    
    // Simulate support response
    setTimeout(() => {
      const responses = [
        "Thank you for reaching out! Let me help you with that.",
        "I understand your concern. Our team will assist you shortly.",
        "That's a great question! Here's what you need to know...",
        "I'm here to help! Could you provide more details?",
        "We appreciate your patience. Let me check that for you."
      ];
      const supportResponse = {
        sender: 'support' as const,
        text: responses[Math.floor(Math.random() * responses.length)],
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      };
      setSupportMessages(prev => [...prev, supportResponse]);
    }, 1500);
  };

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    
    const newMessage = {
      sender: 'customer' as const,
      text: messageInput,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    
    setChatMessages([...chatMessages, newMessage]);
    setMessageInput('');
    
    // Simulate worker response after 2 seconds
    setTimeout(() => {
      const responses = [
        "I'll be there in 15 minutes!",
        "Got it, I'm on my way.",
        "I have all the tools needed for this repair.",
        "Thanks for the details, see you soon!",
        "I'm nearby, will arrive shortly."
      ];
      const workerMessage = {
        sender: 'worker' as const,
        text: responses[Math.floor(Math.random() * responses.length)],
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, workerMessage]);
    }, 2000);
  };

  // Handle professional hiring logic and wallet balance update
  const handleHireWorker = (worker: Worker) => {
    const jobAmount = 1000; 
    
    if (user.walletBalance < jobAmount) {
      alert("Insufficient wallet balance. Please add money to your wallet.");
      return;
    }

    setHiringId(worker.id);

    setTimeout(() => {
      const adminCut = jobAmount * ADMIN_COMMISSION_PERCENT;
      const workerPay = jobAmount - adminCut;

      const updatedCustomer = {
        ...user,
        walletBalance: user.walletBalance - jobAmount
      };
      setUser(updatedCustomer);
      localStorage.setItem('fixit_user', JSON.stringify(updatedCustomer));

      const updatedWorkers = allWorkers.map(w => {
        if (w.id === worker.id) {
          return {
            ...w,
            walletBalance: w.walletBalance + workerPay,
            weeklyEarnings: w.weeklyEarnings + workerPay,
            jobsDone: w.jobsDone + 1
          };
        }
        return w;
      });
      onUpdateWorkers(updatedWorkers);

      setHiringId(null);
      setHiredWorker(worker);
      setChatMessages([{
        sender: 'worker',
        text: `Hello! I'm ${worker.name}. I've received your request and I'm getting ready. I'll be at your location soon!`,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      }]);
      alert(`Payment Successful! ₹${formatCurrency(jobAmount)} processed. Professional ${worker.name} is on the way.`);
    }, 1500);
  };

  // Implement the handleGetEstimate function to fetch AI analysis of the repair task
  const handleGetEstimate = async () => {
    if (!description || !selectedService) {
      alert("Please select a service and describe the problem first.");
      return;
    }
    
    setIsEstimating(true);
    setEstimate(null);
    try {
      const result = await getRepairEstimate(description, selectedService);
      setEstimate(result);
    } catch (error) {
      console.error("Failed to get estimate:", error);
      alert("Could not retrieve AI estimate. Please try again later.");
    } finally {
      setIsEstimating(false);
    }
  };

  // Filter: ONLY show workers who have completed their registration, are verified, and match skills
  const filteredWorkers = allWorkers.filter(w => 
    w.registrationComplete === true &&
    w.verified === true &&
    (!selectedService || w.skills.includes(selectedService)) &&
    (w.name?.toLowerCase().includes(searchQuery.toLowerCase()) || false)
  );

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {hiredWorker && (
        <div className="bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 flex items-center gap-4">
            <img src={hiredWorker.avatar} alt={hiredWorker.name} className="w-12 h-12 rounded-full border-2 border-white" />
            <div className="flex-1">
              <h3 className="text-white font-bold text-lg">{hiredWorker.name}</h3>
              <p className="text-blue-100 text-sm">{hiredWorker.skills.join(', ')}</p>
            </div>
            <button 
              onClick={() => setHiredWorker(null)}
              className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="h-96 overflow-y-auto p-4 bg-slate-50 space-y-3">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs ${msg.sender === 'customer' ? 'bg-blue-600 text-white' : 'bg-white text-slate-800 border border-slate-200'} rounded-2xl px-4 py-3 shadow-sm`}>
                  <p className="text-sm">{msg.text}</p>
                  <p className={`text-xs mt-1 ${msg.sender === 'customer' ? 'text-blue-200' : 'text-slate-400'}`}>{msg.time}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-4 bg-white border-t border-slate-200 flex gap-3">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your message..."
              className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              onClick={handleSendMessage}
              className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-8">
          {/* Repair Request Section */}
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-2xl font-bold mb-6 text-slate-800">What needs fixing?</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Service Category</label>
                  <select 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 appearance-none"
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                  >
                    <option value="">Choose Service...</option>
                    {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="flex items-end">
                   <button 
                    onClick={handleGetEstimate}
                    disabled={isEstimating || !description || !selectedService}
                    className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
                  >
                    {isEstimating ? 'Consulting Expert AI...' : 'Get AI Estimate'}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Describe the fault</label>
                <textarea 
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl h-24 focus:ring-2 focus:ring-blue-500"
                  placeholder="Tell us more about the issue... e.g. Kitchen tap is leaking from the handle."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              
            </div>

            {estimate && (
              <div className="mt-6 p-6 bg-blue-50 border border-blue-100 rounded-3xl animate-in fade-in slide-in-from-top-4">
                <div className="flex items-center gap-2 text-blue-800 font-bold mb-4">
                  <div className="bg-white p-2 rounded-xl text-blue-600 shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  Smart Analysis
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-white p-4 rounded-2xl border border-blue-50 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expected Cost</p>
                    <p className="text-xl font-extrabold text-slate-800 mt-1">{estimate.estimatedCostRange}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-blue-50 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Duration</p>
                    <p className="text-xl font-extrabold text-slate-800 mt-1">{estimate.expectedTime}</p>
                  </div>
                </div>
                <div className="bg-white/50 p-4 rounded-2xl">
                   <p className="text-slate-600 text-sm leading-relaxed">
                    <span className="font-bold text-blue-700">Expert Advice:</span> {estimate.advice}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Worker List Section */}
          <section>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Verified Professionals Nearby</h2>
                <p className="text-slate-500 text-sm">Within 5-10km of your location</p>
              </div>
              <div className="relative w-full md:w-auto">
                <input 
                  type="text"
                  placeholder="Find by name..."
                  className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 absolute left-3 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {filteredWorkers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredWorkers.map(worker => (
                  <div key={worker.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-blue-200 hover:shadow-xl transition-all group">
                    <div className="flex gap-5 items-start mb-6">
                      <div className="relative">
                        <img src={worker.avatar} alt={worker.name} className="w-20 h-20 rounded-2xl object-cover border border-slate-100 shadow-sm" />
                        {worker.verified && (
                          <div className="absolute -top-2 -right-2 bg-blue-600 text-white p-1.5 rounded-xl border-4 border-white shadow-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-extrabold text-xl text-slate-800">{worker.name}</h4>
                          <div className="flex items-center gap-1 text-yellow-500">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                               <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                             </svg>
                             <span className="text-sm font-black">{worker.rating}</span>
                          </div>
                        </div>
                        <p className="text-xs font-bold text-blue-600 mt-1 uppercase tracking-widest">{worker.jobsDone} Successful Repairs</p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {worker.skills.map(skill => (
                            <span key={skill} className="bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button 
                      disabled={hiringId !== null}
                      onClick={() => handleHireWorker(worker)}
                      className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold group-hover:bg-blue-600 transition-all disabled:opacity-50 shadow-lg"
                    >
                      {hiringId === worker.id ? 'Securing Payment...' : `Insta-Hire (₹${formatCurrency(1000)})`}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2.5rem] p-16 text-center shadow-inner">
                 <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border border-slate-100">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                 </div>
                 <h3 className="text-2xl font-extrabold text-slate-700">No Professionals Found</h3>
                 <p className="text-slate-500 max-w-sm mx-auto mt-3 text-lg leading-relaxed">We're waiting for more professionals to complete their background checks and registration.</p>
              </div>
            )}
          </section>
        </div>

        <aside className="w-full md:w-80 space-y-8">
          <WalletCard balance={user.walletBalance} role={user.role} />
          
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold mb-4 text-slate-800">Account Safety</h3>
            <div className="space-y-4">
               <div className="flex gap-3">
                  <div className="text-emerald-500 mt-1">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                     </svg>
                  </div>
                  <p className="text-xs text-slate-500 leading-normal">All professionals undergo mandatory Aadhaar and ID verification.</p>
               </div>
               <div className="flex gap-3">
                  <div className="text-blue-500 mt-1">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                     </svg>
                  </div>
                  <p className="text-xs text-slate-500 leading-normal">Get instant alerts once a professional accepts your repair request.</p>
               </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Floating Circle Button - Bottom Right */}
      {!isSupportChatOpen && (
        <button
          onClick={() => setIsSupportChatOpen(true)}
          className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-full shadow-2xl hover:shadow-blue-400 hover:scale-110 transition-all flex items-center justify-center group"
          style={{ zIndex: 99999 }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span className="absolute bottom-full right-0 mb-3 px-3 py-1 bg-slate-800 text-white text-xs font-bold rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">Need Help?</span>
        </button>
      )}

      {/* Customer Support Chat */}
      {isSupportChatOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[99998] flex items-end sm:items-center justify-end sm:justify-center p-4">
          <div className="w-full sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold">Customer Support</h3>
                <p className="text-blue-100 text-xs">We're here to help!</p>
              </div>
              <button 
                onClick={() => setIsSupportChatOpen(false)}
                className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          
          <div className="h-96 overflow-y-auto p-4 bg-slate-50 space-y-3">
            {supportMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs ${msg.sender === 'customer' ? 'bg-blue-600 text-white' : 'bg-white text-slate-800 border border-slate-200'} rounded-2xl px-4 py-3 shadow-sm`}>
                  {msg.sender === 'support' && (
                    <div className="flex items-center gap-2 mb-2">
                      <div className="bg-blue-100 text-blue-600 p-1 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <span className="text-xs font-bold text-blue-600">Support Agent</span>
                    </div>
                  )}
                  <p className="text-sm">{msg.text}</p>
                  <p className={`text-xs mt-1 ${msg.sender === 'customer' ? 'text-blue-200' : 'text-slate-400'}`}>{msg.time}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-4 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              value={supportMessageInput}
              onChange={(e) => setSupportMessageInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendSupportMessage()}
              placeholder="Ask us anything..."
              className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
            />
            <button
              onClick={handleSendSupportMessage}
              className="bg-blue-600 text-white px-5 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
