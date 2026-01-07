
import { GoogleGenAI } from "@google/genai";
import { YUKPA_SYSTEM_INSTRUCTION, YUKPA_PROMPTS } from "../constants";
import { Language, Dialect } from "../types";

export class YukpaService {
  private ai: any;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async translateText(text: string, from: Language, to: Language, dialect: Dialect): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: YUKPA_PROMPTS.translate(text, from, to, dialect),
      config: {
        systemInstruction: YUKPA_SYSTEM_INSTRUCTION,
        temperature: 0.2,
      },
    });

    return response.text?.trim() || "Error en la traducción.";
  }

  async digitizeImage(base64Image: string): Promise<string> {
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image,
      },
    };

    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [imagePart, { text: YUKPA_PROMPTS.digitize }] },
      config: {
        systemInstruction: YUKPA_SYSTEM_INSTRUCTION,
      },
    });

    return response.text?.trim() || "";
  }
}

export const yukpaService = new YukpaService();
