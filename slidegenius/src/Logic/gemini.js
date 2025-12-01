import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

export const generativeModel = genAI.getGenerativeModel({
  model: "gemini-2.5-pro",
});

export const visionModel = genAI.getGenerativeModel({
  model: "gemini-2.5-pro",
});
