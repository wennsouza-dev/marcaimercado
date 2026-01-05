import { GoogleGenAI, Type } from "@google/genai";
import { Category } from "../types";

// Always use a named parameter for apiKey and use process.env.API_KEY directly.

export const categorizeItem = async (itemName: string): Promise<Category> => {
  let ai: GoogleGenAI | null = null;
  try {
    // Check if process is defined to avoid reference errors in browser if polyfill missing
    if (typeof process !== 'undefined' && process.env && process.env.API_KEY && process.env.API_KEY !== 'PLACEHOLDER_API_KEY') {
      ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    } else {
      console.warn("Gemini API Key is missing or invalid. Defaulting to 'Geral'.");
    }
  } catch (e) {
    console.error("Failed to initialize GoogleGenAI:", e);
  }

  if (!ai) return 'Geral';

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Categorize the following supermarket item into exactly one of these categories: Hortifruti, Açougue, Limpeza, Bebidas, Padaria, Higiene, Geral. Item: "${itemName}". Return only the category name.`,
      config: {
        temperature: 0.1,
        maxOutputTokens: 10,
      }
    });

    // The simplest and most direct way to get the generated text content is by accessing the .text property.
    const category = response.text.trim() as Category;
    const validCategories: Category[] = ['Hortifruti', 'Açougue', 'Limpeza', 'Bebidas', 'Padaria', 'Higiene', 'Geral'];

    if (validCategories.includes(category)) {
      return category;
    }
    return 'Geral';
  } catch (error) {
    console.error("Gemini categorization failed:", error);
    return 'Geral';
  }
};