import React, { useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { Quiz } from './components/Quiz';
import { LeadGate } from './components/LeadGate';
import { ResultsPage } from './components/ResultsPage';
import { QuizStep, UserProfile, LeadData, GeneratedPlan } from './types';
import { generateMealPlan } from './services/geminiService';

const App: React.FC = () => {
  const [step, setStep] = useState<QuizStep>('landing');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [leadData, setLeadData] = useState<LeadData | null>(null);
  const [mealPlan, setMealPlan] = useState<GeneratedPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleStart = () => {
    setStep('quiz');
    window.scrollTo(0, 0);
  };

  const handleQuizComplete = (data: UserProfile) => {
    setUserProfile(data);
    // Transition to Loading/Gate sequence
    setStep('lead-gate'); // We show the gate, but the loading state inside gate handles the "Calculating" visual if needed later
  };

  const handleLeadSubmit = async (data: LeadData) => {
    setLeadData(data);
    setIsGenerating(true);
    // Move to calculating visually if LeadGate component wasn't already showing it
    // In this flow: Gate -> Submit -> Show Spinner -> Fetch -> Show Results
    
    if (userProfile) {
      try {
         const plan = await generateMealPlan(userProfile, data.name);
         setMealPlan(plan);
         setStep('results');
      } catch (e) {
        console.error("Failed to generate", e);
        // In a real app, handle error state. Here we might fall back or show error.
      } finally {
        setIsGenerating(false);
      }
    }
  };

  const handleBackToLanding = () => {
    setStep('landing');
  };

  return (
    <>
      {step === 'landing' && <LandingPage onStart={handleStart} />}
      
      {step === 'quiz' && (
        <Quiz 
          onComplete={handleQuizComplete} 
          onBack={handleBackToLanding} 
        />
      )}

      {step === 'lead-gate' && (
        <LeadGate 
          onSubmit={handleLeadSubmit} 
          isLoading={isGenerating}
        />
      )}

      {step === 'results' && mealPlan && leadData && userProfile && (
        <ResultsPage plan={mealPlan} lead={leadData} userProfile={userProfile} />
      )}
    </>
  );
};

export default App;