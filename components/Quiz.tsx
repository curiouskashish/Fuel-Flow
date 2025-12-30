import React, { useState } from 'react';
import { UserProfile, QuestionConfig } from '../types';
import { ArrowLeft, Check, ChevronRight } from 'lucide-react';

interface QuizProps {
  onComplete: (data: UserProfile) => void;
  onBack: () => void;
}

const QUESTIONS: QuestionConfig[] = [
  {
    id: 1,
    key: 'goal',
    title: 'What is your primary goal?',
    type: 'single',
    options: ['Lose Weight', 'Gain Muscle', 'Balanced Health', 'Improve Energy']
  },
  {
    id: 2,
    key: 'diet',
    title: 'Do you follow any dietary preference?',
    type: 'single',
    options: ['Veg', 'Non-Veg', 'Vegan', 'Eggetarian']
  },
  {
    id: 3,
    key: 'cuisine',
    title: 'What is your preferred cuisine?',
    type: 'single',
    options: ['Indian', 'Mediterranean', 'Continental', 'Asian', 'No Preference']
  },
  {
    id: 4,
    key: 'cookingEffort',
    title: 'How much time can you spend cooking?',
    type: 'single',
    options: ['Quick (<15 mins)', 'Moderate (30-45 mins)', 'I love to cook (60+ mins)']
  },
  {
    id: 5,
    key: 'activityLevel',
    title: 'How active are you daily?',
    type: 'single',
    options: ['Sedentary', 'Lightly Active', 'Moderately Active', 'Athlete']
  },
  {
    id: 6,
    key: 'metrics',
    title: 'Tell us about your body metrics',
    type: 'input'
  },
  {
    id: 7,
    key: 'allergies',
    title: 'Any allergies or exclusions?',
    type: 'multi',
    options: ['Dairy', 'Nuts', 'Gluten', 'Soy', 'Shellfish', 'None']
  },
  {
    id: 8,
    key: 'mealStructure',
    title: 'Preferred meal structure?',
    type: 'single',
    options: ['3 meals a day', '3 meals + 2 snacks', 'Intermittent Fasting']
  }
];

export const Quiz: React.FC<QuizProps> = ({ onComplete, onBack }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  
  const [formData, setFormData] = useState<UserProfile>({
    goal: '',
    diet: '',
    cuisine: '',
    cookingEffort: '',
    activityLevel: '',
    metrics: { height: '', weight: '', age: '', gender: '' },
    allergies: [],
    mealStructure: ''
  });

  // Local state for imperial inputs to combine before saving
  const [imperialHeight, setImperialHeight] = useState({ ft: '', in: '' });

  const currentQuestion = QUESTIONS[currentStepIndex];
  const progress = ((currentStepIndex + 1) / QUESTIONS.length) * 100;

  const handleSingleSelect = (value: string) => {
    setFormData(prev => ({ ...prev, [currentQuestion.key]: value }));
    nextStep();
  };

  const handleMultiToggle = (value: string) => {
    setFormData(prev => {
      const currentList = prev.allergies;
      if (value === 'None') return { ...prev, allergies: ['None'] };
      let newList = currentList.filter(i => i !== 'None');
      if (newList.includes(value)) {
        newList = newList.filter(i => i !== value);
      } else {
        newList.push(value);
      }
      return { ...prev, allergies: newList };
    });
  };

  const handleInputChange = (field: keyof UserProfile['metrics'], value: string) => {
    setFormData(prev => ({
      ...prev,
      metrics: { ...prev.metrics, [field]: value }
    }));
  };

  const nextStep = () => {
    // If using imperial, format it into the string before moving on
    if (currentQuestion.key === 'metrics' && unitSystem === 'imperial') {
         const h = `${imperialHeight.ft}ft ${imperialHeight.in}in`;
         const w = `${formData.metrics.weight}lbs`; // Weight is stored in same field but labeled differently
         setFormData(prev => ({
            ...prev,
            metrics: { ...prev.metrics, height: h, weight: w }
         }));
    } else if (currentQuestion.key === 'metrics' && unitSystem === 'metric') {
        const h = `${formData.metrics.height}cm`;
        const w = `${formData.metrics.weight}kg`;
         setFormData(prev => ({
            ...prev,
            metrics: { ...prev.metrics, height: h, weight: w }
         }));
    }

    if (currentStepIndex < QUESTIONS.length - 1) {
      setDirection(1);
      setTimeout(() => {
        setCurrentStepIndex(prev => prev + 1);
        setDirection(0);
      }, 150);
    } else {
      onComplete(formData);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setDirection(-1);
      setTimeout(() => {
        setCurrentStepIndex(prev => prev - 1);
        setDirection(0);
      }, 150);
    } else {
      onBack();
    }
  };

  const isStepValid = () => {
    if (currentQuestion.type === 'single') return true;
    if (currentQuestion.type === 'multi') return formData.allergies.length > 0;
    if (currentQuestion.type === 'input') {
      const { age, gender } = formData.metrics;
      if (!age || !gender) return false;
      
      if (unitSystem === 'metric') {
          return formData.metrics.height && formData.metrics.weight;
      } else {
          return imperialHeight.ft && imperialHeight.in && formData.metrics.weight;
      }
    }
    return false;
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white text-gray-800">
      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-gray-100">
        <div 
          className="h-full bg-blue-600 transition-all duration-500 ease-out" 
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full">
        {/* Nav */}
        <div className="p-4 flex items-center justify-between">
            <button onClick={prevStep} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={24} />
            </button>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Step {currentStepIndex + 1}/{QUESTIONS.length}
            </span>
            <div className="w-8"></div> {/* Spacer */}
        </div>

        {/* Question Container */}
        <main className={`flex-1 p-6 flex flex-col justify-center transition-opacity duration-300 ${direction !== 0 ? 'opacity-0' : 'opacity-100'}`}>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-10 text-center leading-tight">
            {currentQuestion.title}
            </h2>

            {/* Options */}
            <div className="w-full max-w-md mx-auto space-y-4">
            {currentQuestion.type === 'single' && currentQuestion.options?.map((option) => (
                <button
                key={option}
                onClick={() => handleSingleSelect(option)}
                className="w-full text-left p-5 rounded-2xl border-2 border-gray-100 bg-white hover:border-blue-500 hover:bg-blue-50 transition-all flex justify-between items-center group active:scale-95"
                >
                <span className="font-semibold text-lg text-gray-700 group-hover:text-blue-700">{option}</span>
                <ChevronRight className="text-gray-300 group-hover:text-blue-500" size={24} />
                </button>
            ))}

            {currentQuestion.type === 'multi' && (
                <>
                <div className="grid grid-cols-2 gap-3">
                    {currentQuestion.options?.map((option) => {
                    const isSelected = formData.allergies.includes(option);
                    return (
                        <button
                        key={option}
                        onClick={() => handleMultiToggle(option)}
                        className={`p-4 rounded-xl border-2 transition-all font-medium text-center ${
                            isSelected 
                            ? 'border-blue-600 bg-blue-600 text-white' 
                            : 'border-gray-100 bg-white text-gray-600 hover:border-gray-200'
                        }`}
                        >
                        {option}
                        </button>
                    );
                    })}
                </div>
                <button
                    onClick={nextStep}
                    disabled={!isStepValid()}
                    className={`w-full mt-8 py-4 rounded-full font-bold text-white text-lg transition-all shadow-lg ${
                    isStepValid() 
                        ? 'bg-blue-600 hover:bg-blue-700 hover:-translate-y-1 shadow-blue-200' 
                        : 'bg-gray-300 cursor-not-allowed shadow-none'
                    }`}
                >
                    Continue
                </button>
                </>
            )}

            {currentQuestion.type === 'input' && (
                <div className="space-y-6">
                    {/* Unit Toggle */}
                    <div className="flex justify-center mb-6">
                        <div className="bg-gray-100 p-1 rounded-lg flex">
                            <button 
                                onClick={() => setUnitSystem('metric')}
                                className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${unitSystem === 'metric' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
                            >
                                Metric (cm/kg)
                            </button>
                            <button 
                                onClick={() => setUnitSystem('imperial')}
                                className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${unitSystem === 'imperial' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
                            >
                                Imperial (ft/lb)
                            </button>
                        </div>
                    </div>

                    {/* Gender */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Gender</label>
                        <div className="grid grid-cols-2 gap-4">
                        {['Male', 'Female'].map(g => (
                            <button
                            key={g}
                            onClick={() => handleInputChange('gender', g)}
                            className={`p-4 rounded-xl border-2 text-center font-bold text-lg transition-all ${
                                formData.metrics.gender === g 
                                ? 'border-blue-600 bg-blue-50 text-blue-700' 
                                : 'bg-white border-gray-200 text-gray-400'
                            }`}
                            >
                            {g}
                            </button>
                        ))}
                        </div>
                    </div>
                
                {/* Height / Weight Inputs */}
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                            Height {unitSystem === 'metric' ? '(cm)' : '(ft/in)'}
                        </label>
                        {unitSystem === 'metric' ? (
                            <input
                                type="number"
                                value={formData.metrics.height.replace('cm', '')}
                                onChange={(e) => handleInputChange('height', e.target.value)}
                                className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-600 outline-none font-bold text-lg"
                                placeholder="175"
                            />
                        ) : (
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    value={imperialHeight.ft}
                                    onChange={(e) => setImperialHeight(p => ({...p, ft: e.target.value}))}
                                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-600 outline-none font-bold text-lg"
                                    placeholder="5"
                                />
                                <input
                                    type="number"
                                    value={imperialHeight.in}
                                    onChange={(e) => setImperialHeight(p => ({...p, in: e.target.value}))}
                                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-600 outline-none font-bold text-lg"
                                    placeholder="10"
                                />
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                            Weight {unitSystem === 'metric' ? '(kg)' : '(lbs)'}
                        </label>
                        <input
                            type="number"
                            value={formData.metrics.weight.replace('kg', '').replace('lbs', '')}
                            onChange={(e) => handleInputChange('weight', e.target.value)}
                            className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-600 outline-none font-bold text-lg"
                            placeholder={unitSystem === 'metric' ? "70" : "150"}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Age</label>
                    <input
                    type="number"
                    value={formData.metrics.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-600 outline-none font-bold text-lg"
                    placeholder="30"
                    />
                </div>

                <button
                    onClick={nextStep}
                    disabled={!isStepValid()}
                    className={`w-full mt-8 py-4 rounded-full font-bold text-white text-lg transition-all shadow-lg ${
                    isStepValid() 
                        ? 'bg-blue-600 hover:bg-blue-700 hover:-translate-y-1 shadow-blue-200' 
                        : 'bg-gray-300 cursor-not-allowed shadow-none'
                    }`}
                >
                    Continue
                </button>
                </div>
            )}
            </div>
        </main>
      </div>
    </div>
  );
};
