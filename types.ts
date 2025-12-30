export type QuizStep = 
  | 'landing' 
  | 'quiz' 
  | 'calculating' 
  | 'lead-gate' 
  | 'results';

export interface UserProfile {
  goal: string;
  diet: string;
  cuisine: string;
  cookingEffort: string;
  activityLevel: string;
  metrics: {
    height: string;
    weight: string;
    age: string;
    gender: string;
  };
  allergies: string[];
  mealStructure: string;
}

export interface LeadData {
  name: string;
  phone: string;
}

export interface MealPlanOption {
  name: string;
  calories: number;
  protein: number;
  quantity: string;
  description: string;
  micronutrients: string[];
  expertTip: string;
}

export interface GeneratedPlan {
  dailyCalories: number;
  dailyProtein: number;
  breakfast: MealPlanOption[];
  lunch: MealPlanOption[];
  dinner: MealPlanOption[];
  snacks: MealPlanOption[];
}

export interface QuestionConfig {
  id: number;
  key: keyof UserProfile | 'metrics';
  title: string;
  type: 'single' | 'input' | 'multi';
  options?: string[];
}