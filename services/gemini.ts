
import { GoogleGenAI } from "@google/genai";
import { GenerationParams } from "../types";
import { PROMPT_TEMPLATE } from "../constants";

export const generateDecal = async (params: GenerationParams): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = PROMPT_TEMPLATE
    .replace('{EXPRESSION}', params.expression)
    .replace('{SCALE}', params.scale.toString())
    .replace('{MOUTH_OPEN}', params.mouthOpen.toString());

  const imagePart = {
    inlineData: {
      mimeType: 'image/png',
      data: params.sourceImageBase64.split(',')[1],
    },
  };

  const textPart = {
    text: prompt
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [imagePart, textPart] },
    });

    const candidate = response.candidates?.[0];
    if (!candidate) throw new Error("No response generated.");

    for (const part of candidate.content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data found in the response.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
