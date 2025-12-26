
import { GoogleGenAI, Type } from "@google/genai";

// Lazily initialize the client using Vite env or window fallback.
// Avoid using process.env in the browser.
let ai: GoogleGenAI | null = null;
const getClient = () => {
  try {
    const apiKey = (import.meta as any)?.env?.VITE_GENAI_API_KEY || (window as any)?.GENAI_API_KEY;
    if (!apiKey) return null;
    if (!ai) ai = new GoogleGenAI({ apiKey });
    return ai;
  } catch {
    return null;
  }
};

export const getRepairEstimate = async (description: string, serviceType: string) => {
  try {
    const client = getClient();
    if (!client) {
      // No API key: return a quick heuristic-based estimate
      const base: Record<string, [number, number]> = {
        Plumbing: [400, 1500],
        Electrical: [500, 2000],
        "AC Repair": [800, 3000],
        Carpentry: [300, 1200],
      };
      const [min, max] = base[serviceType] || [500, 1500];
      return {
        estimatedCostRange: `₹${min} - ₹${max}`,
        expectedTime: "1-3 hours",
        advice: "Provide photos and a brief video for accurate quotation.",
      };
    }

    const response = await client.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide a brief estimate for a household repair in Indian Rupees (₹). 
      Service: ${serviceType}
      Problem: ${description}
      Return a JSON object with: 
      - estimatedCostRange (string, including ₹ symbol)
      - expectedTime (string)
      - advice (string, short)`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedCostRange: { type: Type.STRING },
            expectedTime: { type: Type.STRING },
            advice: { type: Type.STRING }
          },
          required: ["estimatedCostRange", "expectedTime", "advice"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      estimatedCostRange: "₹500 - ₹1500",
      expectedTime: "1-3 hours",
      advice: "Please consult a professional for a detailed inspection."
    };
  }
};
