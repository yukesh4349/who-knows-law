/// <reference types="vite/client" />

import { GoogleGenerativeAI } from "@google/generative-ai";

// Support for dual API keys to distribute load (Free Tier Optimization)
const API_KEY_1 = import.meta.env.VITE_GEMINI_API_KEY_1 || import.meta.env.VITE_GEMINI_API_KEY || "";
const API_KEY_2 = import.meta.env.VITE_GEMINI_API_KEY_2 || "";

const getApiKey = () => {
  if (API_KEY_1 && API_KEY_2) {
    return Math.random() > 0.5 ? API_KEY_1 : API_KEY_2;
  }
  return API_KEY_1 || API_KEY_2;
};

const getGenAI = () => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("Gemini API Key not configured. Set VITE_GEMINI_API_KEY in your .env.local file.");
  return new GoogleGenerativeAI(apiKey);
};

export const askLegalDoubt = async (question: string, mode: 'public' | 'lawyer'): Promise<string> => {
  try {
    const genAI = getGenAI();

    const systemInstruction = mode === 'public'
      ? "You are a simplified legal assistant. You MUST ONLY answer questions related to law and legal concepts. If a question is NOT related to law, politely refuse to answer and state that you only handle legal inquiries. Explain legal concepts clearly without jargon. Keep it under 150 words."
      : "You are a senior legal consultant. You MUST ONLY answer questions related to law and legal analysis. If a question is NOT related to law, politely refuse to answer. Provide detailed, structured, and professionally precise legal analysis. Cite relevant sections and case laws.";

    // Gemini 2.0 Flash for public queries (fast), Gemini 1.5 Pro for lawyer analysis (powerful)
    const modelName = mode === 'public' ? 'gemini-2.0-flash' : 'gemini-1.5-pro';

    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: systemInstruction
    });

    const result = await model.generateContent(question);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    const msg = error.message || error.toString();
    if (msg.includes('404')) {
      return `Error: AI model not found. Please verify your Gemini API key has access to the required models.`;
    }
    if (msg.includes('API Key not configured')) {
      return `Error: Gemini API Key is not set. Please add VITE_GEMINI_API_KEY to your .env.local file.`;
    }
    return `Error: ${msg}. Please check your connection or API keys.`;
  }
};

export const getCourtroomStrategy = async (caseDetails: string): Promise<string> => {
  try {
    const genAI = getGenAI();
    // Gemini 1.5 Pro for complex legal strategy simulation
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-pro',
      systemInstruction: "You are an Elite Trial Strategist. You MUST ONLY provide courtroom strategies and legal tactical advice based on case details. If the input is not related to a legal case or courtroom strategy, refuse to answer. Prepare a lawyer for court: 1. Identify strongest arguments. 2. Predict counter-strategy. 3. Suggest evidence. 4. Highlight risks. Provide a 'Court Readiness Score' (1-100). Be tactical and brief."
    });

    const result = await model.generateContent(caseDetails);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error("Strategy API Error:", error);
    return `Strategy Error: ${error.message || error.toString()}`;
  }
};

export const getLearningContent = async (topic: string): Promise<string> => {
  try {
    const genAI = getGenAI();
    // Gemini 2.0 Flash for lightweight educational content
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: "You are a legal educator. You MUST ONLY explain topics related to law. If the topic is not law-related, refuse to explain it. Explain the basics of the law-related topic in a friendly, educational way for a layperson. Keep it under 200 words."
    });

    const result = await model.generateContent(`Explain the basics of "${topic}"`);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error("Learning API Error:", error);
    return `Learning Error: ${error.message || error.toString()}`;
  }
};
