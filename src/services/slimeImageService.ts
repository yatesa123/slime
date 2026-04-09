import { GoogleGenAI } from "@google/genai";
import { Slime } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateSlimeImage(slime: Slime): Promise<string> {
  const prompt = `A single, cute, vibrant, ${slime.color} translucent slime creature with ${slime.eyeType} eyes and a ${slime.mouthType} mouth, decorated with ${slime.combo} patterns. 3D render, glossy, high quality, white background, centered, full body.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64EncodeString: string = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    throw new Error("No image data returned from Gemini");
  } catch (error) {
    console.error("Error generating slime image:", error);
    throw error;
  }
}
