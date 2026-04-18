
import { GoogleGenAI } from "@google/genai";
import { getSystemInstruction } from "../constants";

export const getGeminiResponse = async (userMessage: string, history: { role: 'user' | 'model', parts: { text: string }[] }[], city: string = "Madurai", lang: 'en' | 'ta' = 'en') => {
  try {
    // Initialize GoogleGenAI with the API key from environment variable as per guidelines.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Generate content using the recommended model and passing history roles correctly ('user' or 'model').
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        // Ensure roles are passed correctly as 'user' or 'model'.
        ...history.map(h => ({ role: h.role, parts: h.parts })),
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction: getSystemInstruction(city, lang),
        temperature: 0.7,
        tools: [{ googleSearch: {} }],
      },
    });

    // Access the text property directly on the response object as it's a getter, not a method.
    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I am having trouble connecting to my knowledge base. Please check your internet or try again later.";
  }
};
