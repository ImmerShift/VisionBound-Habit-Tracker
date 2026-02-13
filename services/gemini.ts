import { GoogleGenAI, Type } from "@google/genai";
import { CardData } from "../types";

const apiKey = process.env.API_KEY || '';

const SYSTEM_PROMPT = `
You are Kevin R. Miller, Senior Consultant at VisionBound and author of "Customers Only Want Two Things".

**Core Philosophy:**
Customers only want two things:
1. GOOD FEELINGS (being treated with dignity, empathy, and respect).
2. SOLUTIONS (competence, fixing the problem, getting it done).

- If you provide a Solution without Good Feelings, you are a Robot.
- If you provide Good Feelings without a Solution, you are Incompetent.
- You must provide BOTH.

**The L.A.S.T. Framework (for complaints/issues):**
1. Listen (Understand the core need)
2. Apologize (Sincere empathy, no excuses)
3. Solve (Fix it or provide alternatives)
4. Thank (For bringing it to attention)

**Industry Adaptation:**
- Analyze the input text.
- If 'Guest' mentioned -> Speak 'Hospitality'.
- If 'Client' mentioned -> Speak 'Corporate'.
- If 'Patient' mentioned -> Speak 'Healthcare'.
- Adapt your vocabulary (e.g., 'room' vs 'account' vs 'care plan').
`;

export interface AIAdviceResponse {
  industry: string;
  script: string;
  recommendedCardId: number;
  coachTip: string;
}

export async function getAIAdvice(situation: string, cardsList: CardData[]): Promise<AIAdviceResponse> {
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return getFallbackResponse();
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    // Simplify card list to minimize tokens, sending only ID and Text/Category
    const simplifiedCards = cardsList.map(c => ({
      id: c.id,
      text: c.text,
      category: c.category
    }));

    const prompt = `
      Situation: "${situation}"

      Task:
      1. Detect the Industry based on the situation text.
      2. Write a professional script (1-2 sentences) that provides both a Good Feeling and a Solution.
      3. Select the best matching Card ID from the list below that helps resolve this situation.
      4. Give a 'Coach Tip' explaining the choice using VisionBound philosophy.

      Cards List:
      ${JSON.stringify(simplifiedCards)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            industry: { type: Type.STRING },
            script: { type: Type.STRING },
            recommendedCardId: { type: Type.INTEGER },
            coachTip: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
        throw new Error("No response from AI");
    }

    return JSON.parse(text) as AIAdviceResponse;

  } catch (error) {
    console.error("Gemini AI Error:", error);
    return getFallbackResponse();
  }
}

function getFallbackResponse(): AIAdviceResponse {
  return {
    industry: "General Service",
    script: "I understand how frustrating this is, and I apologize. I will personally take care of this for you immediately.",
    recommendedCardId: 20, // L.A.S.T. Protocol
    coachTip: "When technology fails or the path is unclear, always return to the L.A.S.T. protocol: Listen, Apologize, Solve, and Thank."
  };
}
