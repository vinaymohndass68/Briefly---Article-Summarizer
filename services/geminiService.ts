import { GoogleGenAI } from "@google/genai";
import { TargetLanguage } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is not defined");
  }
  return new GoogleGenAI({ apiKey });
};

export const summarizeArticle = async (text: string, language: TargetLanguage, maxChars: number): Promise<string> => {
  try {
    const ai = getAiClient();
    
    const prompt = `
      You are an expert editor and summarizer. 
      Analyze the following article text carefully.
      
      Task:
      1. Identify the most critical and relevant points from the text.
      2. Extract these points and form a concise summary.
      3. The output MUST be in **${language}**.
      4. Format the output strictly as a bulleted list.
      5. For each bullet point, start with a bold short phrase (concept) followed by a brief description.
      6. Do not include any introductory or concluding remarks. Just the list.
      7. **STRICT CONSTRAINT**: The total character count of your entire response (including formatting, bullet points, and spaces) MUST NOT exceed ${maxChars} characters.
      
      Article Text:
      ${text}
    `;

    // Using gemini-2.5-flash for speed and efficiency in text processing
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.3,
        topK: 40,
        topP: 0.95,
      }
    });

    const resultText = response.text;
    if (!resultText) {
        throw new Error("No summary generated.");
    }
    
    return resultText;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};