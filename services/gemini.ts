
import { GoogleGenAI, Type } from "@google/genai";
import { CardData } from "../types";

// Use GEMINI_API_KEY as primary, fallback to API_KEY
const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';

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
  recommendedCardId: number | string;
  coachTip: string;
}

export interface JournalReflectionResponse {
  mirror: string; // The AI reflecting back what it heard
  blindSpot: string; // A potential gap in reasoning
  validationScore: number; // 1-10 integrity score
  suggestedCardId?: string; // Optional card recommendation
}

export async function getAIAdvice(situation: string, cardsList: CardData[]): Promise<AIAdviceResponse> {
  console.log("getAIAdvice called with situation:", situation);
  
  if (!apiKey) {
    console.warn("Gemini API Key is missing. Please set GEMINI_API_KEY or API_KEY.");
    return getFallbackResponse();
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    // Simplify card list to minimize tokens
    const simplifiedCards = cardsList.map(c => ({
      id: c.id,
      text: c.text || c.title,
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

    console.log("Calling Gemini API...");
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
            recommendedCardId: { type: Type.STRING },
            coachTip: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    console.log("Gemini API response received:", text ? "Success" : "Empty");
    
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AIAdviceResponse;

  } catch (error) {
    console.error("Gemini AI Error:", error);
    return getFallbackResponse();
  }
}

export async function analyzeJournalEntry(entry: string, habitTitle: string): Promise<JournalReflectionResponse> {
  if (!apiKey) return getFallbackReflection();

  const ai = new GoogleGenAI({ apiKey });

  try {
    const prompt = `
      User is journaling about the habit: "${habitTitle}".
      User's Entry: "${entry}"

      Task:
      1. "Mirror": Summarize the user's action and intent in 1 sentence.
      2. "BlindSpot": Identify one potential weakness, missed opportunity, or selfish motivation in their approach. Be challenging but supportive.
      3. "ValidationScore": Rate the quality/integrity of this application from 1-10.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are an executive coach holding a mirror to the user's behavior. You value integrity, empathy, and results.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mirror: { type: Type.STRING },
            blindSpot: { type: Type.STRING },
            validationScore: { type: Type.INTEGER }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as JournalReflectionResponse;

  } catch (error) {
    console.error("Gemini Reflection Error:", error);
    return getFallbackReflection();
  }
}

function getFallbackResponse(): AIAdviceResponse {
  return {
    industry: "General Service",
    script: "I understand how frustrating this is, and I apologize. I will personally take care of this for you immediately.",
    recommendedCardId: "20",
    coachTip: "When technology fails, always return to the L.A.S.T. protocol."
  };
}

function getFallbackReflection(): JournalReflectionResponse {
  return {
    mirror: "You took action to resolve the situation.",
    blindSpot: "Did you ensure the other person truly felt heard, or did you just fix the mechanical issue?",
    validationScore: 8
  };
}
