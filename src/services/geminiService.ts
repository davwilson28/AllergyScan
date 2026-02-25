import { GoogleGenAI, Type } from "@google/genai";

export interface AllergenAlert {
  ingredient: string;
  risk: string;
  severity: 'high' | 'medium';
}

export interface AnalysisResult {
  safe: boolean;
  ingredients: string[];
  alerts: AllergenAlert[];
}

const SYSTEM_INSTRUCTION = `You are a clinical nutritionist. Analyze the following ingredients list for common allergens (Gluten, Dairy, Nuts, Soy, Shellfish, etc.) and common intolerances (Lactose, Fructose, etc.).
Return a JSON object with:
"safe": boolean
"ingredients": an array of all ingredients found.
"alerts": an array of objects containing { "ingredient": string, "risk": string, "severity": "high" | "medium" }.
Be extremely precise. If an ingredient is a hidden source of an allergen (like "whey" for dairy), flag it.`;

export async function analyzeIngredients(ingredients: string): Promise<AnalysisResult> {
  const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  
  const response = await genAI.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: ingredients,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          safe: { type: Type.BOOLEAN },
          ingredients: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          alerts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                ingredient: { type: Type.STRING },
                risk: { type: Type.STRING },
                severity: { 
                  type: Type.STRING,
                  description: "Must be 'high' or 'medium'"
                }
              },
              required: ["ingredient", "risk", "severity"]
            }
          }
        },
        required: ["safe", "ingredients", "alerts"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("Failed to get analysis from AI");
  }

  return JSON.parse(text) as AnalysisResult;
}
