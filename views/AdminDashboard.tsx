
import React, { useState, useEffect } from 'react';
import { User, Worker, UserRole } from '../types';
import { ADMIN_COMMISSION_PERCENT } from '../constants';

interface AdminDashboardProps {
  user: User;
  workers: Worker[];
}

interface Conversation {
  id: string;
  customerId: string;
  customerName: string;
  customerAvatar: string;
  workerId: string;
  workerName: string;
  workerAvatar: string;
  messages: Array<{sender: 'customer' | 'worker' | 'admin', text: string, time: string}>;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, workers }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'customers' | 'professionals' | 'communications'>('overview');
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [workersList, setWorkersList] = useState<Worker[]>(workers);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [adminMessage, setAdminMessage] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: 'conv_1',
      customerId: 'c_1',
      customerName: 'Rajesh Kumar',
      customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rajesh',
      workerId: 'w_1',
      workerName: 'Ramesh Kumar',
      workerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ramesh',
      messages: [
        {sender: 'customer', text: 'Hi, I need help with my kitchen tap leakage', time: '10:30 AM'},
        {sender: 'worker', text: 'I can help you with that. I\'ll be there in 15 minutes.', time: '10:32 AM'},
        {sender: 'customer', text: 'Great! Looking forward to it.', time: '10:33 AM'}
      ]
    },
    {
      id: 'conv_2',
      customerId: 'c_2',
      customerName: 'Priya Sharma',
      customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',
      workerId: 'w_2',
      workerName: 'Arun Singh',
      workerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=arun',
      messages: [
        {sender: 'customer', text: 'My AC is not cooling properly', time: '11:00 AM'},
        {sender: 'worker', text: 'I\'ll check the compressor and refrigerant levels', time: '11:05 AM'},
        {sender: 'customer', text: 'Thanks, I\'ll wait for you', time: '11:06 AM'},
        {sender: 'worker', text: 'On my way, arriving in 20 minutes', time: '11:10 AM'}
      ]
    }
  ]);
  const [customers, setCustomers] = useState<User[]>([
    {
      id: 'c_1',
      name: 'Rajesh Kumar',
      email: 'rajesh@example.com',
      role: UserRole.CUSTOMER,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rajesh',
      walletBalance: 5000
    },
    {
      id: 'c_2',
      name: 'Priya Sharma',
      email: 'priya@example.com',
      role: UserRole.CUSTOMER,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',
      walletBalance: 3500
    }
  ]);
  
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [showWorkerForm, setShowWorkerForm] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', role: UserRole.CUSTOMER });

  const formatCurrency = (val: number) => val.toLocaleString('en-IN', { maximumFractionDigits: 0 });

  // Sync workersList with the workers prop whenever it changes
  useEffect(() => {
    setWorkersList(workers);
  }, [workers]);

  const totalWorkerEarnings = workersList.reduce((sum, w) => sum + w.walletBalance, 0);
  const totalCommissionEarned = (totalWorkerEarnings / (1 - ADMIN_COMMISSION_PERCENT)) * ADMIN_COMMISSION_PERCENT;
  const totalCustomers = customers.length;
  const totalProfessionals = workersList.length;

  const handleVerifyWorker = (workerId: string) => {
    setWorkersList(workersList.map(w => 
      w.id === workerId 
        ? { ...w, verified: true }
        : w
    ));
    if (selectedWorker?.id === workerId) {
      setSelectedWorker({ ...selectedWorker, verified: true });
    }
  };

  const handleRejectWorker = (workerId: string) => {
    setWorkersList(workersList.filter(w => w.id !== workerId));
    setSelectedWorker(null);
  };

  const handleAddCustomer = () => {
    if (formData.name && formData.email) {
      const newCustomer: User = {
        id: `c_${Date.now()}`,
        name: formData.name,
        email: formData.email,
        role: UserRole.CUSTOMER,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.email}`,
        walletBalance: 0
      };
      setCustomers([...customers, newCustomer]);
      setFormData({ name: '', email: '', role: UserRole.CUSTOMER });
      setShowCustomerForm(false);
    }
  };

  const handleUpdateCustomer = () => {
    if (selectedCustomer && formData.name && formData.email) {
      setCustomers(customers.map(c => 
        c.id === selectedCustomer.id 
          ? { ...c, name: formData.name, email: formData.email }
          : c
      ));
      setFormData({ name: '', email: '', role: UserRole.CUSTOMER });
      setSelectedCustomer(null);
    }
  };

  const handleDeleteCustomer = (id: string) => {
    setCustomers(customers.filter(c => c.id !== id));
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-all">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Active Customers</p>
          <h3 className="text-4xl font-extrabold text-blue-600">{totalCustomers}</h3>
          <div className="mt-2 text-xs text-slate-400 font-medium">Total registered users</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-all">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Total Professionals</p>
          <h3 className="text-4xl font-extrabold text-emerald-600">{totalProfessionals}</h3>
          <div className="mt-2 text-xs text-slate-400 font-medium">{workersList.filter(w => w.verified).length} verified</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-all">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Platform Earnings</p>
          <h3 className="text-4xl font-extrabold text-amber-600">₹{formatCurrency(totalCommissionEarned)}</h3>
          <div className="mt-2 text-xs text-slate-400 font-medium">{ADMIN_COMMISSION_PERCENT * 100}% per job</div>
        </div>
        <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-6 rounded-3xl shadow-xl text-white hover:shadow-2xl transition-all">
          <p className="text-purple-100 text-xs font-bold uppercase tracking-widest mb-1">System Status</p>
          <h3 className="text-4xl font-extrabold">Active</h3>
          <div className="mt-2 text-xs text-purple-200 font-medium flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
            All systems operational
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex border-b border-slate-100 flex-wrap">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 px-6 py-4 text-sm font-bold transition-all ${
              activeTab === 'overview'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`flex-1 px-6 py-4 text-sm font-bold transition-all ${
              activeTab === 'customers'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            👥 Customers ({totalCustomers})
          </button>
          <button
            onClick={() => setActiveTab('professionals')}
            className={`flex-1 px-6 py-4 text-sm font-bold transition-all ${
              activeTab === 'professionals'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            🔧 Professionals ({totalProfessionals})
          </button>
          <button
            onClick={() => setActiveTab('communications')}
            className={`flex-1 px-6 py-4 text-sm font-bold transition-all ${
              activeTab === 'communications'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            💬 Communications ({conversations.length})
          </button>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl border border-blue-200">
                  <h3 className="text-lg font-bold text-blue-900 mb-4">Platform Overview</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-blue-700 font-medium">Total Users:</span>
                      <span className="font-bold text-blue-900">{totalCustomers + totalProfessionals}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700 font-medium">Verified Professionals:</span>
                      <span className="font-bold text-blue-900">{workersList.filter(w => w.verified).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700 font-medium">Customer Wallet Balance:</span>
                      <span className="font-bold text-blue-900">₹{formatCurrency(customers.reduce((sum, c) => sum + c.walletBalance, 0))}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700 font-medium">Total Professional Balance:</span>
                      <span className="font-bold text-blue-900">₹{formatCurrency(totalWorkerEarnings)}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 rounded-2xl border border-emerald-200">
                  <h3 className="text-lg font-bold text-emerald-900 mb-4">Quick Stats</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-emerald-700 font-medium">Registrations This Month:</span>
                      <span className="font-bold text-emerald-900">12</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-emerald-700 font-medium">Avg. Jobs Per Professional:</span>
                      <span className="font-bold text-emerald-900">{totalProfessionals > 0 ? (workersList.reduce((sum, w) => sum + w.jobsDone, 0) / totalProfessionals).toFixed(1) : 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-emerald-700 font-medium">Platform Rating:</span>
                      <span className="font-bold text-emerald-900">4.8 ⭐</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-emerald-700 font-medium">System Uptime:</span>
                      <span className="font-bold text-emerald-900">99.9%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Customers Tab */}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              <button
                onClick={() => {
                  setShowCustomerForm(!showCustomerForm);
                  setSelectedCustomer(null);
                  setFormData({ name: '', email: '', role: UserRole.CUSTOMER });
                }}
                className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all"
              >
                + Add New Customer
              </button>

              {showCustomerForm && (
                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-200 space-y-4">
                  <h3 className="font-bold text-lg text-blue-900">{selectedCustomer ? 'Edit Customer' : 'Add New Customer'}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Customer Name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="p-3 border border-blue-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="p-3 border border-blue-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={selectedCustomer ? handleUpdateCustomer : handleAddCustomer}
                      className="flex-1 bg-emerald-600 text-white py-2 rounded-xl font-bold hover:bg-emerald-700"
                    >
                      {selectedCustomer ? 'Update' : 'Add'} Customer
                    </button>
                    <button
                      onClick={() => {
                        setShowCustomerForm(false);
                        setSelectedCustomer(null);
                        setFormData({ name: '', email: '', role: UserRole.CUSTOMER });
                      }}
                      className="flex-1 bg-slate-300 text-slate-700 py-2 rounded-xl font-bold hover:bg-slate-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Customers Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Name</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Email</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Wallet Balance</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map(customer => (
                      <tr key={customer.id} className="hover:bg-slate-50">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <img src={customer.avatar} className="w-10 h-10 rounded-full" alt={customer.name} />
                            <span className="font-bold text-slate-800">{customer.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-slate-600">{customer.email}</td>
                        <td className="px-6 py-5 font-bold text-blue-600">₹{formatCurrency(customer.walletBalance)}</td>
                        <td className="px-6 py-5">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedCustomer(customer);
                                setFormData({ name: customer.name, email: customer.email, role: UserRole.CUSTOMER });
                                setShowCustomerForm(true);
                              }}
                              className="text-blue-600 hover:text-blue-900 font-bold text-sm"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteCustomer(customer.id)}
                              className="text-red-600 hover:text-red-900 font-bold text-sm"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Professionals Tab */}
          {activeTab === 'professionals' && (
            <div className="space-y-6">
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
                <p className="text-emerald-800 font-bold">Total Professionals: <span className="text-2xl text-emerald-600">{totalProfessionals}</span> | Verified: <span className="text-emerald-600 font-bold">{workersList.filter(w => w.verified).length}</span> | Pending Verification: <span className="text-amber-600 font-bold">{workersList.filter(w => !w.verified).length}</span></p>
              </div>

              {/* Pending Verification Section */}
              {workersList.filter(w => !w.verified).length > 0 && (
                <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-amber-900 mb-4 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Pending Verification ({workersList.filter(w => !w.verified).length})
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-white border-b border-amber-200">
                          <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Worker Detail</th>
                          <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                          <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Skills</th>
                          <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-amber-100">
                        {workersList.filter(w => !w.verified).map(worker => (
                          <tr key={worker.id} className="hover:bg-amber-100 transition-colors">
                            <td className="px-6 py-5">
                              <div className="flex items-center gap-3">
                                <img src={worker.avatar} className="w-10 h-10 rounded-xl" alt={worker.name} />
                                <div>
                                  <div className="font-bold text-slate-800">{worker.name}</div>
                                  <div className="text-xs text-slate-400">{worker.email || 'Email not provided'}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5">
                              <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded flex items-center gap-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Waiting Verification
                              </span>
                            </td>
                            <td className="px-6 py-5">
                              <div className="text-xs text-slate-600 font-medium">{worker.skills.join(', ') || 'No skills'}</div>
                            </td>
                            <td className="px-6 py-5">
                              <button 
                                onClick={() => setSelectedWorker(worker)}
                                className="text-blue-600 hover:text-blue-900 font-bold text-sm bg-blue-50 px-3 py-1 rounded hover:bg-blue-100 transition-colors"
                              >
                                Review & Verify
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Worker Detail</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Weekly Pay</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Jobs Done</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rating</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {workersList.filter(w => w.verified).length > 0 ? workersList.filter(w => w.verified).map(worker => (
                      <tr key={worker.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <img src={worker.avatar} className="w-10 h-10 rounded-xl" alt={worker.name} />
                            <div>
                              <div className="font-bold text-slate-800">{worker.name}</div>
                              <div className="text-xs text-slate-400">{worker.skills.join(', ')}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded">✓ Verified</span>
                        </td>
                        <td className="px-6 py-5 font-bold text-blue-600">₹{formatCurrency(worker.weeklyEarnings)}</td>
                        <td className="px-6 py-5 font-bold">{worker.jobsDone}</td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-amber-500">{worker.rating}</span>
                            <span>⭐</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <button 
                            onClick={() => setSelectedWorker(worker)}
                            className="text-blue-600 hover:text-blue-900 font-bold text-sm"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">
                          No verified professionals yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Communications Tab */}
          {activeTab === 'communications' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">Customer-Professional Communications</h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Conversations List */}
                <div className="lg:col-span-1">
                  <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-slate-200 bg-white font-bold text-slate-700">Conversations</div>
                    {conversations.length > 0 ? (
                      conversations.map(conv => (
                        <button
                          key={conv.id}
                          onClick={() => setSelectedConversation(conv)}
                          className={`w-full p-4 border-b border-slate-100 text-left hover:bg-white transition-colors ${
                            selectedConversation?.id === conv.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="font-bold text-slate-800 text-sm">{conv.customerName}</p>
                              <p className="text-xs text-slate-500">→ {conv.workerName}</p>
                              <p className="text-[10px] text-slate-400 mt-1">{conv.messages.length} messages</p>
                            </div>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="p-6 text-center text-slate-400 text-sm">
                        No conversations yet
                      </div>
                    )}
                  </div>
                </div>

                {/* Chat View */}
                <div className="lg:col-span-2">
                  {selectedConversation ? (
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col h-96 md:h-full">
                      {/* Chat Header */}
                      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 text-white">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex -space-x-2">
                            <img src={selectedConversation.customerAvatar} alt={selectedConversation.customerName} className="w-8 h-8 rounded-full border-2 border-white" />
                            <img src={selectedConversation.workerAvatar} alt={selectedConversation.workerName} className="w-8 h-8 rounded-full border-2 border-white" />
                          </div>
                          <div>
                            <p className="font-bold">{selectedConversation.customerName}</p>
                            <p className="text-blue-100 text-xs">↔ {selectedConversation.workerName}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => setSelectedConversation(null)}
                          className="text-white hover:bg-white/20 p-1 rounded float-right"
                        >
                          ✕
                        </button>
                      </div>

                      {/* Messages */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                        {selectedConversation.messages.map((msg, idx) => (
                          <div key={idx} className={`flex ${msg.sender === 'customer' ? 'justify-start' : msg.sender === 'worker' ? 'justify-start' : 'justify-end'}`}>
                            <div className={`max-w-xs ${
                              msg.sender === 'admin'
                                ? 'bg-purple-100 text-purple-900 border-2 border-purple-300'
                                : msg.sender === 'customer'
                                ? 'bg-blue-50 text-slate-800 border border-blue-200'
                                : 'bg-emerald-50 text-slate-800 border border-emerald-200'
                            } rounded-2xl px-4 py-2 shadow-sm`}>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold capitalize">{msg.sender}</span>
                                <span className="text-[10px] text-slate-500">{msg.time}</span>
                              </div>
                              <p className="text-sm">{msg.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Admin Reply Box */}
                      <div className="border-t border-slate-200 p-4 bg-white">
                        <div className="flex gap-3">
                          <input
                            type="text"
                            value={adminMessage}
                            onChange={(e) => setAdminMessage(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && adminMessage.trim()) {
                                setSelectedConversation({
                                  ...selectedConversation,
                                  messages: [...selectedConversation.messages, {
                                    sender: 'admin',
                                    text: adminMessage,
                                    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                                  }]
                                });
                                setAdminMessage('');
                              }
                            }}
                            placeholder="Send admin message..."
                            className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                          />
                          <button
                            onClick={() => {
                              if (adminMessage.trim()) {
                                setSelectedConversation({
                                  ...selectedConversation,
                                  messages: [...selectedConversation.messages, {
                                    sender: 'admin',
                                    text: adminMessage,
                                    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                                  }]
                                });
                                setAdminMessage('');
                              }
                            }}
                            className="bg-purple-600 text-white px-4 py-3 rounded-2xl font-bold hover:bg-purple-700 transition-colors"
                          >
                            Send
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 h-96 md:h-full flex items-center justify-center">
                      <div className="text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <p className="text-slate-500 font-medium">Select a conversation to view messages</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Worker Detail Modal */}
      {selectedWorker && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-8">
              <div className="flex gap-4 items-center flex-1">
                <img src={selectedWorker.avatar} className="w-20 h-20 rounded-3xl border-4 border-slate-50 shadow-sm" alt="" />
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-3xl font-extrabold text-slate-800">{selectedWorker.name}</h2>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      selectedWorker.verified
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {selectedWorker.verified ? '✓ Verified' : 'Pending Verification'}
                    </span>
                  </div>
                  <p className="text-slate-500 font-medium">Aadhaar: <span className="font-mono">{selectedWorker.aadhaarId}</span></p>
                  <p className="text-slate-500 font-medium text-sm mt-1">Skills: {selectedWorker.skills.join(', ')}</p>
                </div>
              </div>
              <button onClick={() => setSelectedWorker(null)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="space-y-2">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Selfie Verification</p>
                <div className="h-40 bg-slate-100 rounded-2xl flex items-center justify-center overflow-hidden">
                  {selectedWorker.photoProof ? (
                    <img src={selectedWorker.photoProof} className="h-full w-full object-cover rounded-2xl" alt="Selfie" />
                  ) : (
                    <span className="text-slate-400">No photo</span>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Secondary ID Proof</p>
                <div className="h-40 bg-slate-100 rounded-2xl flex items-center justify-center overflow-hidden">
                  {selectedWorker.otherIdProof ? (
                    <img src={selectedWorker.otherIdProof} className="h-full w-full object-cover rounded-2xl" alt="ID Document" />
                  ) : (
                    <span className="text-slate-400">No ID</span>
                  )}
                </div>
              </div>
            </div>

            {!selectedWorker.verified && (
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl mb-6">
                <p className="text-amber-900 font-semibold text-sm">⚠️ This professional is waiting for your verification. Review the documents and approve or reject the registration.</p>
              </div>
            )}

            <div className="flex gap-4">
              {!selectedWorker.verified ? (
                <>
                  <button 
                    onClick={() => {
                      handleVerifyWorker(selectedWorker.id);
                      setSelectedWorker(null);
                    }}
                    className="flex-1 bg-emerald-600 text-white font-bold py-4 rounded-2xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Approve & Verify
                  </button>
                  <button 
                    onClick={() => {
                      handleRejectWorker(selectedWorker.id);
                      setSelectedWorker(null);
                    }}
                    className="flex-1 bg-rose-50 text-rose-600 font-bold py-4 rounded-2xl hover:bg-rose-100 transition-all"
                  >
                    Reject
                  </button>
                </>
              ) : (
                <div className="w-full bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-center">
                  <p className="text-emerald-900 font-bold">✓ This professional is verified and can work on the platform</p>
                </div>
              )}
              <button 
                onClick={() => setSelectedWorker(null)}
                className="flex-1 bg-slate-200 text-slate-700 font-bold py-4 rounded-2xl hover:bg-slate-300 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
