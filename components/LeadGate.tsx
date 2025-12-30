import React, { useState } from 'react';
import { LeadData } from '../types';
import { Lock, Loader2 } from 'lucide-react';

interface LeadGateProps {
  onSubmit: (data: LeadData) => void;
  isLoading: boolean;
}

export const LeadGate: React.FC<LeadGateProps> = ({ onSubmit, isLoading }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && phone) {
      onSubmit({ name, phone });
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white items-center justify-center p-6 text-center">
      <div className="w-full max-w-sm space-y-8">
        
        {isLoading ? (
          <div className="flex flex-col items-center animate-in fade-in duration-700">
             <div className="relative mb-8">
                <div className="w-20 h-20 rounded-full border-4 border-blue-100 animate-spin border-t-blue-600"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                   <span className="text-2xl">⚡</span>
                </div>
             </div>
             <h2 className="text-2xl font-bold text-gray-900">Optimizing Fuel...</h2>
             <p className="text-gray-500 mt-2 max-w-xs mx-auto">Analyzing metabolic needs and selecting nutrient-dense options.</p>
          </div>
        ) : (
          <div className="animate-in slide-in-from-bottom-10 duration-500">
            <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600">
              <Lock size={32} />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Plan Ready!</h2>
            <p className="text-gray-500 mb-8 leading-relaxed">
              Enter your details to unlock your personalized <strong>FuelFlow</strong> nutrition dashboard and protein breakdown.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-4 border-2 border-gray-100 rounded-xl focus:border-blue-600 outline-none transition-colors font-medium"
                  placeholder="John Doe"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-4 border-2 border-gray-100 rounded-xl focus:border-blue-600 outline-none transition-colors font-medium"
                  placeholder="+1 (555) 000-0000"
                />
              </div>

              <div className="pt-4">
                 <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl text-lg shadow-xl shadow-blue-200 transition-transform active:scale-95"
                >
                  Unlock Plan
                </button>
              </div>
            </form>

            <p className="text-xs text-gray-400 mt-8 flex items-center justify-center gap-1">
              <Lock size={12} />
              Secure & Private.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
