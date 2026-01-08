
import { GoogleGenAI } from "@google/genai";
import { YUKPA_SYSTEM_INSTRUCTION, YUKPA_PROMPTS } from "./constants";
import { Language, Dialect } from "./types";

export class YukpaService {
  async *translateTextStream(text: string, from: Language, to: Language, dialect: Dialect): AsyncGenerator<string> {
    try {
      // Create a new instance right before making an API call to use the latest key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-3-pro-preview',
        contents: YUKPA_PROMPTS.translate(text, from, to, dialect),
        config: {
          systemInstruction: YUKPA_SYSTEM_INSTRUCTION,
          temperature: 0.1,
          topP: 0.95,
          maxOutputTokens: 8192,
        },
      });

      if (!responseStream) {
        throw new Error("No se pudo iniciar el stream del motor.");
      }

      for await (const chunk of responseStream) {
        if (chunk.text) {
          yield chunk.text;
        }
      }
    } catch (error: any) {
      console.error("Error en YukpaService:", error);
      throw error;
    }
  }

  async digitizeImage(base64Image: string): Promise<string> {
    try {
      // Create a new instance right before making an API call to use the latest key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const imagePart = {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Image,
        },
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: { parts: [imagePart, { text: YUKPA_PROMPTS.digitize }] },
        config: {
          systemInstruction: YUKPA_SYSTEM_INSTRUCTION,
          temperature: 0,
        },
      });

      return response.text?.trim() || "";
    } catch (error: any) {
      console.error("Error en digitización:", error);
      throw error;
    }
  }
}

export const yukpaService = new YukpaService();
