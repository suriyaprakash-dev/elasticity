
import { GoogleGenAI, Type } from "@google/genai";
import { AIInsights } from "../types.ts";

export const getMarketInsights = async (
  productName: string,
  category: string,
  pedValue: number,
  price: number
): Promise<AIInsights> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const prompt = `Analyze the price elasticity of demand for "${productName}" in the "${category}" category. 
  The calculated PED is ${pedValue.toFixed(2)} at a price point of $${price}.
  
  Please provide:
  1. A summary of what this elasticity means for this specific retail product.
  2. Broader market context for this category.
  3. Typical competitor benchmarks.
  4. Specific pricing recommendations.
  5. An optimal price range based on market standards.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          marketContext: { type: Type.STRING },
          competitorBenchmarks: { type: Type.STRING },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          optimalPriceRange: {
            type: Type.OBJECT,
            properties: {
              min: { type: Type.NUMBER },
              max: { type: Type.NUMBER }
            },
            required: ["min", "max"]
          }
        },
        required: ["summary", "marketContext", "competitorBenchmarks", "recommendations", "optimalPriceRange"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response text from AI");

  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("Invalid AI response format");
  }
};
