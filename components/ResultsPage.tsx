import React, { useState, useRef } from 'react';
import { GeneratedPlan, LeadData, MealPlanOption, UserProfile } from '../types';
import { Download, Flame, Sun, Moon, Coffee, Utensils, X, Info, Dumbbell, Sparkles, Loader2, Scale } from 'lucide-react';
import { generateMoreOptions } from '../services/geminiService';

interface ResultsPageProps {
  plan: GeneratedPlan;
  lead: LeadData;
  userProfile: UserProfile;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({ plan: initialPlan, lead, userProfile }) => {
  const [currentPlan, setCurrentPlan] = useState<GeneratedPlan>(initialPlan);
  const [selectedItem, setSelectedItem] = useState<MealPlanOption | null>(null);
  const [loadingLucky, setLoadingLucky] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownloadClick = () => {
    if (!reportRef.current) return;
    setIsDownloading(true);

    const element = reportRef.current;
    
    // We need to ensure the view is optimised for PDF before generating
    // However, html2pdf grabs the element as is.
    
    const opt = {
      margin: [10, 10, 10, 10], // top, left, bottom, right
      filename: `FuelFlow-Plan-${lead.name.replace(/\s+/g, '-')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    // @ts-ignore
    if (window.html2pdf) {
        // @ts-ignore
        window.html2pdf().set(opt).from(element).save().then(() => {
            setIsDownloading(false);
        });
    } else {
        // Fallback if script failed to load
        window.print();
        setIsDownloading(false);
    }
  };

  const handleLuckyClick = async (mealType: keyof GeneratedPlan) => {
    if (loadingLucky) return;
    setLoadingLucky(mealType as string);
    try {
        const newOptions = await generateMoreOptions(userProfile, mealType as string);
        if (newOptions && newOptions.length > 0) {
            setCurrentPlan(prev => ({
                ...prev,
                [mealType]: [...(prev[mealType] as MealPlanOption[]), ...newOptions]
            }));
        }
    } catch (e) {
        console.error("Failed to fetch lucky options", e);
    } finally {
        setLoadingLucky(null);
    }
  };

  const MealSection = ({ 
    title, 
    mealKey,
    icon: Icon, 
    options, 
    colorClass,
    bgClass
  }: { 
    title: string; 
    mealKey: keyof GeneratedPlan;
    icon: React.ElementType; 
    options: MealPlanOption[]; 
    colorClass: string;
    bgClass: string;
  }) => {
    // If empty (e.g. skipped breakfast), don't render
    if (!Array.isArray(options) || options.length === 0) return null;

    return (
      <div className="mb-10 break-inside-avoid print:mb-6 page-break-inside-avoid">
        <div className="flex items-center gap-3 mb-4 px-1">
          <div className={`p-2 rounded-lg ${bgClass} ${colorClass}`}>
             <Icon size={20} />
          </div>
          <h3 className="font-bold text-xl text-gray-800">{title} Options</h3>
        </div>
        
        {/* Container: Horizontal Scroll on Mobile, Grid on Desktop */}
        <div className="
            flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mb-4 px-1
            md:grid md:grid-cols-3 md:overflow-visible md:pb-0 md:mb-0
            no-scrollbar
            print:grid print:grid-cols-3 print:gap-4 print:overflow-visible
        ">
          {options.map((opt, idx) => (
            <div 
                key={idx} 
                onClick={() => setSelectedItem(opt)}
                className="
                    flex-none w-[40%] md:w-auto
                    snap-start
                    bg-white p-4 rounded-xl border border-gray-100 shadow-sm 
                    hover:shadow-md hover:border-blue-200 transition-all cursor-pointer 
                    flex flex-col h-full group relative overflow-hidden
                    print:w-auto print:border print:shadow-none print:break-inside-avoid
                "
            >
              <div className="flex justify-between items-start mb-2">
                <p className="font-bold text-gray-800 text-lg group-hover:text-blue-600 transition-colors leading-tight line-clamp-2 w-3/4">
                    {opt.name}
                </p>
                <div className="flex flex-col items-end">
                    <span className="text-sm font-bold text-gray-900 whitespace-nowrap">{opt.calories} cal</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-3 bg-gray-50 p-1.5 rounded-lg w-fit">
                  <Scale size={12} />
                  <span>{opt.quantity}</span>
                  <span className="text-gray-300">|</span>
                  <span className="text-blue-600">{opt.protein}g Protein</span>
              </div>

              <p className="text-sm text-gray-500 mb-4 line-clamp-3 flex-grow leading-relaxed">
                {opt.description}
              </p>
              
              <div className="flex flex-wrap gap-1 mt-auto">
                {opt.micronutrients?.slice(0, 2).map((micro, mIdx) => (
                    <span key={mIdx} className="px-2 py-0.5 bg-gray-50 border border-gray-200 rounded-md text-[10px] uppercase font-bold text-gray-500 tracking-wide truncate max-w-full">
                        {micro}
                    </span>
                ))}
              </div>
            </div>
          ))}

          {/* I'm Feeling Lucky Card - Hidden in PDF */}
          <div 
            onClick={() => handleLuckyClick(mealKey)}
            className="
                flex-none w-[40%] md:w-auto
                snap-start
                bg-gradient-to-br from-blue-50 to-indigo-50 
                border-2 border-dashed border-blue-200 
                p-4 rounded-xl 
                hover:border-blue-400 hover:bg-blue-100 transition-all cursor-pointer 
                flex flex-col items-center justify-center gap-3 text-center h-full min-h-[200px]
                group
                print:hidden
            "
            data-html2canvas-ignore="true" 
          >
             {loadingLucky === mealKey ? (
                 <Loader2 className="animate-spin text-blue-600" size={32} />
             ) : (
                 <>
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-blue-500 group-hover:scale-110 transition-transform">
                        <Sparkles size={24} />
                    </div>
                    <div>
                        <p className="font-bold text-blue-900 text-sm">I'm Feeling Lucky</p>
                        <p className="text-xs text-blue-600/70 mt-1">Generate 3 more options</p>
                    </div>
                 </>
             )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white pb-24 relative font-sans print:bg-white print:pb-0">
      
      {/* Top Bar */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-gray-100 z-40 flex justify-between items-center print:hidden" data-html2canvas-ignore="true">
        <div className="flex items-center gap-2">
            <span className="font-bold text-xl tracking-tight text-blue-600">FuelFlow</span>
        </div>
        <button 
          onClick={handleDownloadClick}
          disabled={isDownloading} 
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-full hover:bg-black font-medium text-sm transition-all shadow-lg shadow-gray-200 disabled:opacity-50"
        >
          {isDownloading ? <Loader2 size={16} className="animate-spin"/> : <Download size={16} />}
          {isDownloading ? 'Generating PDF...' : 'Download PDF'}
        </button>
      </div>

      <div ref={reportRef} className="max-w-6xl mx-auto p-4 md:p-8 bg-white" id="report-content">
        
        {/* Dashboard Header */}
        <div className="bg-gray-50 rounded-3xl p-6 md:p-10 mb-12 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8 border border-gray-100 print:bg-white print:border-none print:p-0 print:mb-6">
           <div>
              <div className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold mb-3 uppercase tracking-wider print:hidden">
                  Verified Plan
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">
                  Hello, <span className="text-blue-600">{lead.name}</span>
              </h1>
              <p className="text-gray-500 text-lg">Here is your optimized daily nutrition plan.</p>
           </div>
           
           <div className="flex gap-4">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 min-w-[120px] text-center print:border-2">
                 <div className="text-gray-400 text-xs font-bold uppercase mb-1">Calories</div>
                 <div className="text-2xl font-black text-gray-900 flex justify-center items-center gap-1">
                    <Flame size={20} className="text-orange-500" fill="currentColor" />
                    {currentPlan.dailyCalories}
                 </div>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 min-w-[120px] text-center print:border-2">
                 <div className="text-gray-400 text-xs font-bold uppercase mb-1">Protein</div>
                 <div className="text-2xl font-black text-gray-900 flex justify-center items-center gap-1">
                    <Dumbbell size={20} className="text-blue-500" fill="currentColor" />
                    {currentPlan.dailyProtein}g
                 </div>
              </div>
           </div>
        </div>

        {/* Meal Grids */}
        <div className="space-y-4">
          <MealSection 
            title="Breakfast" 
            mealKey="breakfast"
            icon={Sun} 
            options={currentPlan.breakfast} 
            colorClass="text-orange-600"
            bgClass="bg-orange-100" 
          />
           <MealSection 
            title="Lunch" 
            mealKey="lunch"
            icon={Utensils} 
            options={currentPlan.lunch} 
            colorClass="text-green-600"
            bgClass="bg-green-100" 
          />
           <MealSection 
            title="Dinner" 
            mealKey="dinner"
            icon={Moon} 
            options={currentPlan.dinner} 
            colorClass="text-blue-600"
            bgClass="bg-blue-100" 
          />
           <MealSection 
            title="Snacks" 
            mealKey="snacks"
            icon={Coffee} 
            options={currentPlan.snacks} 
            colorClass="text-purple-600"
            bgClass="bg-purple-100" 
          />
        </div>

        {/* Disclaimer Footer */}
        <div className="mt-16 pt-8 border-t border-gray-100 text-center max-w-2xl mx-auto print:mt-8">
            <p className="text-xs text-gray-400 leading-relaxed">
              Medical Disclaimer: This plan is generated by AI based on provided metrics. It does not constitute medical advice. Please consult a physician before making significant dietary changes. 
              <br/>© 2024 FuelFlow.
            </p>
        </div>
      </div>

      {/* Item Detail Modal - Hidden during download via ref scoping */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in print:hidden" data-html2canvas-ignore="true">
           <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
              
              <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gray-50/50">
                 <div>
                    <h3 className="text-2xl font-bold text-gray-900 leading-tight mb-1">{selectedItem.name}</h3>
                    <div className="flex gap-3 text-sm font-medium items-center">
                        <span className="text-gray-500 flex items-center gap-1"><Scale size={14}/> {selectedItem.quantity}</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <span className="text-orange-600">{selectedItem.calories} Cal</span>
                    </div>
                 </div>
                 <button onClick={() => setSelectedItem(null)} className="p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors">
                    <X size={20} className="text-gray-700"/>
                 </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6">
                 <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Nutrients</h4>
                    <div className="flex flex-wrap gap-2">
                        {selectedItem.micronutrients?.map((m, i) => (
                           <div key={i} className="px-3 py-1 bg-green-50 text-green-700 border border-green-100 rounded-full text-sm font-medium">
                              {m}
                           </div>
                        ))}
                        <div className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-full text-sm font-medium">
                            {selectedItem.protein}g Protein
                        </div>
                    </div>
                 </div>

                 <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
                    <div className="flex items-center gap-2 mb-2 text-blue-700 font-bold">
                       <Info size={18} /> Dietitian Tip
                    </div>
                    <p className="text-blue-900 leading-relaxed">
                       "{selectedItem.expertTip || 'Pair this with plenty of water for optimal digestion.'}"
                    </p>
                 </div>
                 
                 <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Description</h4>
                    <p className="text-gray-600 leading-relaxed">{selectedItem.description}</p>
                 </div>
              </div>

              <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-center">
                 <button onClick={() => setSelectedItem(null)} className="text-gray-500 font-semibold hover:text-gray-900">Close</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};