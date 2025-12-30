import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserProfile, GeneratedPlan, MealPlanOption } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to get schema for a list of meals
function getMealListSchema() {
  return {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        quantity: { type: Type.STRING },
        calories: { type: Type.INTEGER },
        protein: { type: Type.INTEGER },
        description: { type: Type.STRING },
        micronutrients: { type: Type.ARRAY, items: { type: Type.STRING } },
        expertTip: { type: Type.STRING },
      },
    },
  };
}

export const generateMealPlan = async (profile: UserProfile, userName: string): Promise<GeneratedPlan> => {
  const ai = getAI();
  const model = "gemini-3-flash-preview";

  // Common context for both prompts
  const baseContext = `
    User: ${userName}
    Goal: ${profile.goal}
    Diet: ${profile.diet}
    Cuisine: ${profile.cuisine}
    Biometrics: ${profile.metrics.gender}, ${profile.metrics.age}yr, ${profile.metrics.height}, ${profile.metrics.weight}.
    Allergies: ${profile.allergies.join(', ')}
    Structure: ${profile.mealStructure}
    
    IMPORTANT: 
    - Keep "description" under 15 words.
    - Keep "expertTip" under 10 words.
    - Keep "quantity" precise (e.g. "150g").
  `;

  // Define Request 1: Stats + Breakfast + Lunch
  const promptPart1 = `
    ${baseContext}
    Task:
    1. Calculate daily calories & protein.
    2. Generate 3 options for Breakfast and Lunch.
    
    Rules:
    - If "Intermittent Fasting", Breakfast must be an empty array [].
    - Otherwise, provide 3 distinct Breakfast options.
    - Provide 3 distinct Lunch options.
  `;

  // Define Request 2: Dinner + Snacks
  const promptPart2 = `
    ${baseContext}
    Task:
    1. Generate 3 options for Dinner and Snacks.
    
    Rules:
    - Provide 3 distinct Dinner options.
    - If "3 meals a day", Snacks must be an empty array [].
    - Otherwise, provide 3 distinct Snacks options.
  `;

  try {
    // Run both requests in parallel to prevent timeout/truncation
    const [response1, response2] = await Promise.all([
      ai.models.generateContent({
        model: model,
        contents: promptPart1,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dailyCalories: { type: Type.INTEGER },
              dailyProtein: { type: Type.INTEGER },
              breakfast: getMealListSchema(),
              lunch: getMealListSchema(),
            },
          },
        },
      }),
      ai.models.generateContent({
        model: model,
        contents: promptPart2,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dinner: getMealListSchema(),
              snacks: getMealListSchema(),
            },
          },
        },
      }),
    ]);

    const part1 = response1.text ? JSON.parse(response1.text) : {};
    const part2 = response2.text ? JSON.parse(response2.text) : {};

    // Merge results
    return {
      dailyCalories: part1.dailyCalories || 2000,
      dailyProtein: part1.dailyProtein || 150,
      breakfast: part1.breakfast || [],
      lunch: part1.lunch || [],
      dinner: part2.dinner || [],
      snacks: part2.snacks || [],
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return getFallbackPlan();
  }
};

export const generateMoreOptions = async (profile: UserProfile, mealType: string): Promise<MealPlanOption[]> => {
  const ai = getAI();
  const model = "gemini-3-flash-preview";

  const prompt = `
    Generate 3 NEW and DISTINCT ${mealType} options.
    Goal: ${profile.goal}, Diet: ${profile.diet}, Cuisine: ${profile.cuisine}.
    Allergies: ${profile.allergies.join(', ')}.
    
    Constraints:
    - Quantity: specific (e.g. "1 cup").
    - Description: under 15 words.
    - ExpertTip: under 10 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: getMealListSchema(), // Reusing the array schema
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as MealPlanOption[];
  } catch (error) {
    console.error("Lucky generation error", error);
    return [];
  }
};

function getFallbackPlan(): GeneratedPlan {
    const fallbackItem: MealPlanOption = { 
        name: "Data Unavailable", 
        quantity: "N/A",
        calories: 0, 
        protein: 0, 
        description: "Please try again.", 
        micronutrients: ["Error"], 
        expertTip: "Connectivity issue." 
    };
    return {
      dailyCalories: 2000,
      dailyProtein: 150,
      breakfast: [fallbackItem],
      lunch: [fallbackItem],
      dinner: [fallbackItem],
      snacks: [fallbackItem]
    };
}
