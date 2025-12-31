import { GoogleGenAI, Type } from "@google/genai";

export class GeminiService {
  /**
   * Maps a human intent string to planetary coordinates.
   */
  async locateByIntent(intent: string) {
    // Initialize GoogleGenAI with the API key directly from process.env.API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the STRABO Geographer. A user provides an intent: "${intent}".
      Map this intent to coordinates on our data-planet (Phi: 0-6.28, Theta: 0-3.14).
      Topics are mapped as follows:
      - Infrastructure/Code: Phi 0-1.5
      - Art/Humanities: Phi 1.5-3.1
      - Science/Math: Phi 3.1-4.7
      - Philosophy/Occult: Phi 4.7-6.28
      Return JSON only.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            phi: { type: Type.NUMBER, description: "Longitude equivalent in radians" },
            theta: { type: Type.NUMBER, description: "Latitude equivalent in radians" },
            ritual_chant: { type: Type.STRING, description: "A mystical invocation for retrieval" },
            observation: { type: Type.STRING, description: "Geographic reasoning for these coordinates" }
          },
          required: ["phi", "theta", "ritual_chant", "observation"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  }

  /**
   * Performs a generative ritual on an asset.
   */
  async transformAsset(content: string, ritual: string) {
    // Initialize GoogleGenAI with the API key directly from process.env.API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Perform the ritual "${ritual}" upon this binary data: "${content}".
      Describe the resulting artifact and determine the semantic shift in topology (dPhi, dTheta).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            distillate: { type: Type.STRING, description: "The transformed data output" },
            summary: { type: Type.STRING, description: "Brief description of the transformation" },
            dPhi: { type: Type.NUMBER, description: "Shift in longitude (-1.0 to 1.0)" },
            dTheta: { type: Type.NUMBER, description: "Shift in latitude (-1.0 to 1.0)" }
          },
          required: ["distillate", "summary", "dPhi", "dTheta"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  }
}