import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-3-flash-preview";

export const aiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});
