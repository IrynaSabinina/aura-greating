import { GoogleGenAI, Type } from "@google/genai";

export const generateAuraGreeting = async (name: string) => {
  // Fix: Initialize the GoogleGenAI client using process.env.API_KEY directly as per SDK guidelines.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Fix: Use the ai.models.generateContent pattern with the correct model name and text prompt.
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a magical, poetic, and welcoming greeting for someone named "${name}". 
               Also, suggest 3 personality traits (aura words) based on the "vibe" of the name.
               Return the response in a structured JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          message: {
            type: Type.STRING,
            description: "A 2-3 sentence poetic greeting.",
          },
          aura: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Three single words representing an aura.",
          },
        },
        required: ["message", "aura"],
      },
    },
  });

  try {
    // Fix: Access the response text property directly (not as a function call) and parse the JSON string.
    const jsonStr = response.text?.trim() || "";
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    return {
      message: `Welcome, ${name}. It's a pleasure to have you here.`,
      aura: ["Kind", "Inquisitive", "Warm"],
    };
  }
};