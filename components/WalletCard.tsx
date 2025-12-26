
import React from 'react';
import { MINIMUM_WORKER_BALANCE } from '../constants';
import { UserRole } from '../types';

interface WalletCardProps {
  balance: number;
  role: UserRole;
}

const WalletCard: React.FC<WalletCardProps> = ({ balance, role }) => {
  const isWorker = role === UserRole.WORKER;
  const withdrawable = isWorker ? Math.max(0, balance - MINIMUM_WORKER_BALANCE) : balance;

  const formatCurrency = (val: number) => {
    return val.toLocaleString('en-IN');
  };

  return (
    <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-6">
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest bg-white/10 px-2 py-1 rounded-lg backdrop-blur-sm">Secure Wallet</span>
        </div>

        <div className="space-y-4">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <p className="text-[10px] text-blue-100 font-black uppercase tracking-widest mb-1 opacity-80">Withdrawable Funds</p>
            <p className="text-3xl font-extrabold">₹{formatCurrency(withdrawable)}</p>
          </div>
          
          {isWorker && (
            <div className="bg-black/10 backdrop-blur-md rounded-2xl p-4 border border-white/5">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-blue-100 font-black uppercase tracking-widest mb-0.5 opacity-60">Locked Base Security</p>
                  <p className="text-lg font-bold">₹{formatCurrency(MINIMUM_WORKER_BALANCE)}</p>
                </div>
                <div className="text-blue-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <button className="w-full mt-6 bg-white text-blue-600 font-bold py-4 rounded-2xl hover:bg-blue-50 transition-all shadow-lg text-sm uppercase tracking-widest">
          {role === UserRole.CUSTOMER ? 'Recharge Wallet' : 'Payout Request'}
        </button>
      </div>

      {/* Background Decorative Elements */}
      <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
      <div className="absolute -left-12 -top-12 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl"></div>
    </div>
  );
};

export default WalletCard;
