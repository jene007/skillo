import React, { useState, useCallback } from 'react';
import { Worker, UserRole } from '../types';
import { SERVICES } from '../constants';
import WalletCard from '../components/WalletCard';
import CameraCapture from '../components/CameraCapture';

interface WorkerDashboardProps {
  user: Worker;
  setUser: (user: Worker) => void;
}

const WorkerDashboard: React.FC<WorkerDashboardProps> = ({ user, setUser }) => {
  const [activeTab, setActiveTab] = useState<'jobs' | 'registration' | 'wallet'>(
    user.registrationComplete ? 'jobs' : 'registration'
  );
  
  // Registration Form State
  const [name, setName] = useState(user.name || '');
  const [aadhaar, setAadhaar] = useState(user.aadhaarId || '');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(user.skills || []);
  const [photoProof, setPhotoProof] = useState<string | null>(user.photoProof || null);
  const [otherIdProof, setOtherIdProof] = useState<string | null>(user.otherIdProof || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cameraMode, setCameraMode] = useState<'photo' | 'id' | null>(null);
  const [idProofFile, setIdProofFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  
  // Chat state
  const [activeCustomer, setActiveCustomer] = useState<{name: string, avatar: string} | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{sender: 'customer' | 'worker', text: string, time: string}>>([]);
  const [messageInput, setMessageInput] = useState('');

  const formatCurrency = (val: number) => val.toLocaleString('en-IN');

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    
    const newMessage = {
      sender: 'worker' as const,
      text: messageInput,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    
    setChatMessages([...chatMessages, newMessage]);
    setMessageInput('');
    
    // Simulate customer response after 2 seconds
    setTimeout(() => {
      const responses = [
        "Thank you! That sounds good.",
        "Perfect, see you soon!",
        "Great, I'll be waiting.",
        "Thanks for the update!",
        "Sounds good, take your time."
      ];
      const customerMessage = {
        sender: 'customer' as const,
        text: responses[Math.floor(Math.random() * responses.length)],
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, customerMessage]);
    }, 2000);
  };

  const handleCloseCamera = useCallback(() => {
    setCameraMode(null);
  }, []);

  const handleCapture = useCallback((imageData: string) => {
    if (cameraMode === 'photo') {
      setPhotoProof(imageData);
    } else if (cameraMode === 'id') {
      setOtherIdProof(imageData);
    }
    setCameraMode(null);
  }, [cameraMode]);

  const openCamera = (type: 'photo' | 'id') => {
    setCameraMode(type);
  };

  const removeImage = (type: 'photo' | 'id') => {
    if (type === 'photo') {
      setPhotoProof(null);
      setPhotoFile(null);
    } else {
      setOtherIdProof(null);
      setIdProofFile(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'id') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File size should be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'photo') {
        setPhotoProof(reader.result as string);
      } else {
        setOtherIdProof(reader.result as string);
      }
    };
    reader.readAsDataURL(file);

    if (type === 'photo') {
      setPhotoFile(file);
    } else {
      setIdProofFile(file);
    }
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const handleRegistrationSubmit = () => {
    if (!name || !aadhaar || selectedSkills.length === 0 || !photoProof || !otherIdProof) {
      alert("Please complete all details including Aadhaar ID, photo proof, and skills to register.");
      return;
    }
    
    if (aadhaar.length !== 12) {
      alert("Please enter a valid 12-digit Aadhaar number.");
      return;
    }

    setIsSubmitting(true);

    // Simulate registration processing
    setTimeout(() => {
      const updatedUser: Worker = { 
        ...user, 
        name, 
        skills: selectedSkills,
        aadhaarId: aadhaar,
        photoProof,
        otherIdProof,
        registrationComplete: true,
        verified: false
      };
      setUser(updatedUser);
      setIsSubmitting(false);
      alert("Registration Submitted! Your profile is waiting for admin verification. You will be notified once verified.");
      setActiveTab('jobs');
    }, 1500);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {activeCustomer && (
        <div className="bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 p-4 flex items-center gap-4">
            <img src={activeCustomer.avatar} alt={activeCustomer.name} className="w-12 h-12 rounded-full border-2 border-white" />
            <div className="flex-1">
              <h3 className="text-white font-bold text-lg">{activeCustomer.name}</h3>
              <p className="text-emerald-100 text-sm">Customer</p>
            </div>
            <button 
              onClick={() => setActiveCustomer(null)}
              className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="h-96 overflow-y-auto p-4 bg-slate-50 space-y-3">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'worker' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs ${msg.sender === 'worker' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-800 border border-slate-200'} rounded-2xl px-4 py-3 shadow-sm`}>
                  <p className="text-sm">{msg.text}</p>
                  <p className={`text-xs mt-1 ${msg.sender === 'worker' ? 'text-emerald-200' : 'text-slate-400'}`}>{msg.time}</p>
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
              className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <button
              onClick={handleSendMessage}
              className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-emerald-700 transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-8">
          {/* Tabs */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="flex border-b border-slate-200">
              <button
                onClick={() => setActiveTab('jobs')}
                className={`px-6 py-4 text-sm font-medium ${
                  activeTab === 'jobs' 
                    ? 'text-blue-600 border-b-2 border-blue-600' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Available Jobs
              </button>
              <button
                onClick={() => setActiveTab('registration')}
                className={`px-6 py-4 text-sm font-medium ${
                  activeTab === 'registration' 
                    ? 'text-blue-600 border-b-2 border-blue-600' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Registration Profile
              </button>
              <button
                onClick={() => setActiveTab('wallet')}
                className={`px-6 py-4 text-sm font-medium ${
                  activeTab === 'wallet' 
                    ? 'text-blue-600 border-b-2 border-blue-600' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Earnings & Wallet
              </button>
            </div>

            <div className="p-6">
              {activeTab === 'registration' && (
                <div className="space-y-8">
                  <h2 className="text-2xl font-bold">Professional Registration</h2>
                  <p className="text-slate-500">Enter your legal details and proofs to join our marketplace.</p>
                  
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Full Name (as per ID)</label>
                        <input 
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g. Ramesh Kumar"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Aadhaar ID Number</label>
                        <input 
                          type="text"
                          value={aadhaar}
                          maxLength={12}
                          onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ''))}
                          className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-mono"
                          placeholder="1234 5678 9012"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                        <p className="font-bold text-slate-700 mb-4 text-center">Live Photo Proof</p>
                        {photoProof ? (
                          <div className="relative group">
                            <img 
                              src={photoProof} 
                              alt="Your photo proof"
                              className="w-full h-48 object-cover rounded-xl border-2 border-emerald-200"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                              <label className="cursor-pointer bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all">
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleFileChange(e, 'photo')}
                                />
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                              </label>
                              <button 
                                onClick={() => openCamera('photo')}
                                className="bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all"
                                aria-label="Retake photo"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                              </button>
                              <button 
                                onClick={() => removeImage('photo')}
                                className="bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all"
                                aria-label="Remove photo"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-4">
                            <div 
                              onClick={() => openCamera('photo')}
                              className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:bg-white transition-colors h-24 flex flex-col items-center justify-center"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <p className="text-slate-500 text-sm font-medium">Take Photo</p>
                            </div>
                            <div className="relative">
                              <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                              </div>
                              <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-slate-50 text-slate-400">or</span>
                              </div>
                            </div>
                            <label className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:bg-white transition-colors h-24 flex flex-col items-center justify-center">
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleFileChange(e, 'photo')}
                              />
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                              </svg>
                              <p className="text-slate-500 text-sm font-medium">Upload Photo</p>
                              <p className="text-xs text-slate-400 mt-0.5">PNG, JPG, JPEG (Max 5MB)</p>
                            </label>
                          </div>
                        )}
                      </div>
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                        <p className="font-bold text-slate-700 mb-4 text-center">ID Proof</p>
                        {otherIdProof ? (
                          <div className="relative group">
                            <img 
                              src={otherIdProof} 
                              alt="Your ID proof"
                              className="w-full h-48 object-contain bg-white rounded-xl border-2 border-emerald-200 p-2"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                              <label className="cursor-pointer bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all">
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleFileChange(e, 'id')}
                                />
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                              </label>
                              <button 
                                onClick={() => removeImage('id')}
                                className="bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all"
                                aria-label="Remove ID photo"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center cursor-pointer hover:bg-white transition-colors h-48 flex flex-col items-center justify-center">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleFileChange(e, 'id')}
                            />
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p className="text-slate-500 font-medium">Upload ID Proof</p>
                            <p className="text-xs text-slate-400 mt-1">PNG, JPG, JPEG (Max 5MB)</p>
                          </label>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-4">Select your expertise</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {SERVICES.map(skill => (
                          <button
                            key={skill}
                            onClick={() => toggleSkill(skill)}
                            className={`p-3 rounded-xl border text-sm font-semibold transition-all ${
                              selectedSkills.includes(skill) 
                                ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                            }`}
                          >
                            {skill}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button 
                      disabled={isSubmitting}
                      onClick={handleRegistrationSubmit}
                      className="w-full bg-blue-600 text-white font-bold py-5 rounded-2xl shadow-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          Processing Details...
                        </>
                      ) : (
                        'Complete Registration'
                      )}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'jobs' && (
                <div className="space-y-6">
                  {!user.registrationComplete ? (
                    <div className="bg-blue-50 border border-blue-200 p-12 rounded-3xl text-center">
                      <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <h3 className="text-2xl font-bold text-blue-900 mb-3">Registration Incomplete</h3>
                      <p className="text-blue-700 max-w-md mx-auto mb-8 text-lg">You must provide your Aadhaar ID, photo proof, and skills before you can accept any jobs.</p>
                      <button 
                        onClick={() => setActiveTab('registration')}
                        className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold shadow-lg hover:bg-blue-700 transition-all"
                      >
                        Go to Registration
                      </button>
                    </div>
                  ) : !user.verified ? (
                    <div className="bg-amber-50 border border-amber-200 p-12 rounded-3xl text-center">
                      <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <h3 className="text-2xl font-bold text-amber-900 mb-3">Waiting for Verification</h3>
                      <p className="text-amber-700 max-w-md mx-auto mb-8 text-lg">Your profile is under review by our admin team. Once verified, you'll be able to accept jobs from customers. This usually takes 24-48 hours.</p>
                      <div className="flex items-center justify-center gap-2 text-amber-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span className="font-bold">Verification in progress...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-slate-800">Job Enquiries for {user.skills.join(', ')}</h3>
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></span>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Live Updates</span>
                        </div>
                      </div>
                      <div className="space-y-4">
                        {[
                          { type: 'Plumbing', problem: 'Tap leakage in kitchen', distance: '2.4 km', price: 350 },
                          { type: 'Electrical', problem: 'Main switch board sparking', distance: '4.8 km', price: 600 },
                          { type: 'AC Repair', problem: 'AC not cooling enough', distance: '1.2 km', price: 1200 },
                        ].filter(j => user.skills.includes(j.type)).length > 0 ? (
                          [
                            { type: 'Plumbing', problem: 'Tap leakage in kitchen', distance: '2.4 km', price: 350, customer: 'Rajesh Kumar' },
                            { type: 'Electrical', problem: 'Main switch board sparking', distance: '4.8 km', price: 600, customer: 'Priya Sharma' },
                            { type: 'AC Repair', problem: 'AC not cooling enough', distance: '1.2 km', price: 1200, customer: 'Amit Patel' },
                          ].filter(j => user.skills.includes(j.type)).map((job, idx) => (
                            <div key={idx} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-all">
                              <div className="flex gap-4 flex-1">
                                <div className="bg-white p-3 rounded-xl border border-slate-200 text-blue-600 shadow-sm">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  </svg>
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-slate-800">{job.type}</span>
                                    <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full uppercase tracking-widest">{job.distance}</span>
                                  </div>
                                  <p className="text-sm text-slate-500 mt-1">{job.problem}</p>
                                </div>
                              </div>
                              <div className="text-right flex items-center gap-3">
                                <div>
                                  <p className="font-bold text-xl text-slate-800">₹{formatCurrency(job.price)}</p>
                                  <button className="mt-1 text-sm font-bold text-blue-600 hover:text-blue-800">Accept Request</button>
                                </div>
                                <button 
                                  onClick={() => {
                                    setActiveCustomer({
                                      name: job.customer,
                                      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${job.customer}`
                                    });
                                    setChatMessages([{
                                      sender: 'customer',
                                      text: `Hi! I need help with: ${job.problem}`,
                                      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                                    }]);
                                  }}
                                  className="bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-emerald-700 transition-colors text-sm flex items-center gap-2"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                  </svg>
                                  Chat
                                </button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-slate-400 text-center py-12 italic">No immediate enquiries matching your skills in your 10km radius.</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'wallet' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 mb-6">Earnings Overview</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                        <p className="text-xs text-blue-600 font-bold uppercase tracking-widest mb-2">Weekly Payout</p>
                        <p className="text-4xl font-extrabold text-slate-800">₹{formatCurrency(user.weeklyEarnings || 0)}</p>
                        <p className="text-[10px] text-slate-400 mt-2 italic">Earnings since Monday</p>
                      </div>
                      <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-2">Locked Base</p>
                        <p className="text-4xl font-extrabold text-slate-400">₹500</p>
                        <p className="text-[10px] text-slate-400 mt-2 italic">Minimum account reserve</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center shadow-sm">
                    <p className="text-slate-400 italic font-medium">Detailed transaction history will be displayed here once you complete your first job.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="w-full md:w-80 space-y-8">
          <WalletCard balance={user.walletBalance} role={UserRole.WORKER} />
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold mb-4 text-slate-800">Professional Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                <span className="text-slate-500 font-medium">Registration</span>
                <span className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase ${
                  user.registrationComplete 
                    ? 'bg-emerald-100 text-emerald-600' 
                    : 'bg-amber-100 text-amber-600'
                }`}>
                  {user.registrationComplete ? 'Complete' : 'Pending'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                <span className="text-slate-500 font-medium">Verification Status</span>
                <span className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase ${
                  user.verified 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'bg-amber-100 text-amber-600'
                }`}>
                  {user.verified ? 'Verified' : 'Waiting for Verification'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Expertise</span>
                <span className="font-semibold text-slate-800">
                  {user.skills?.length || 0} {user.skills?.length === 1 ? 'skill' : 'skills'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm pt-2 border-t border-slate-50">
                <span className="text-slate-500 font-medium">Withdrawal Limit</span>
                <span className="font-bold text-rose-500">
                  ₹{user.walletBalance > 500 ? formatCurrency(user.walletBalance - 500) : 0}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Camera Modal */}
      {cameraMode && (
        <CameraCapture
          onCapture={handleCapture}
          onClose={handleCloseCamera}
        />
      )}
    </div>
  );
};

export default WorkerDashboard;