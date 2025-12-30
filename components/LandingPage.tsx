import React from 'react';
import { ArrowRight, Activity, CheckCircle2 } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col min-h-[100dvh] bg-white text-gray-800">
      {/* Navbar */}
      <nav className="p-6 max-w-7xl mx-auto w-full flex justify-between items-center z-10 relative">
        <div className="flex items-center gap-2 font-bold text-2xl tracking-tight">
          <span className="text-blue-600">Fuel</span>
          <span className="text-gray-900">Flow</span>
        </div>
        <button className="hidden md:block text-sm font-medium text-gray-600 hover:text-blue-600">
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col md:flex-row items-center justify-center px-6 gap-12 max-w-7xl mx-auto w-full py-12">
        
        {/* Left Content */}
        <div className="flex-1 space-y-8 text-center md:text-left z-10">
          <div className="inline-block px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 font-medium text-sm mb-2 border border-blue-100">
            AI-Powered Nutrition
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-[1.1]">
            Optimize your <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              daily diet
            </span>
          </h1>
          <p className="text-gray-500 text-xl leading-relaxed max-w-lg mx-auto md:mx-0">
            Get a tailored meal plan with protein targets, micronutrients, and dietitian tips in seconds.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <button
              onClick={onStart}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full text-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition-all hover:-translate-y-1"
            >
              Start Customizing <ArrowRight size={20} />
            </button>
          </div>

          <div className="pt-4 flex items-center justify-center md:justify-start gap-6 text-sm font-medium text-gray-500">
             <span className="flex items-center gap-1"><CheckCircle2 size={16} className="text-green-500"/> Scientific</span>
             <span className="flex items-center gap-1"><CheckCircle2 size={16} className="text-green-500"/> Balanced</span>
             <span className="flex items-center gap-1"><CheckCircle2 size={16} className="text-green-500"/> Personal</span>
          </div>
        </div>

        {/* Right Content - Minimal Graphic */}
        <div className="flex-1 w-full max-w-md flex justify-center relative">
          {/* Background decorative blob */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-gradient-to-tr from-blue-100 to-purple-100 rounded-full blur-3xl opacity-60"></div>

          {/* Minimal Card */}
          <div className="relative bg-white p-6 rounded-3xl shadow-xl border border-gray-100 w-full max-w-sm transform transition-all hover:scale-[1.02]">
             <div className="flex items-center justify-between mb-6">
                <div>
                   <h3 className="font-bold text-gray-900 text-lg">Daily Goal</h3>
                   <p className="text-gray-400 text-xs">Recommended</p>
                </div>
                <div className="bg-green-100 text-green-700 p-2 rounded-lg">
                   <Activity size={24} />
                </div>
             </div>

             <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                   <span className="text-gray-600 font-medium">Calories</span>
                   <span className="text-gray-900 font-bold">2,100</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                   <span className="text-gray-600 font-medium">Protein</span>
                   <span className="text-blue-600 font-bold">145g</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                   <span className="text-gray-600 font-medium">Carbs</span>
                   <span className="text-gray-900 font-bold">220g</span>
                </div>
             </div>

             <div className="mt-6 pt-6 border-t border-gray-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center text-xs font-bold text-yellow-700">AI</div>
                <p className="text-xs text-gray-400 italic">"Perfectly balanced for muscle gain."</p>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};