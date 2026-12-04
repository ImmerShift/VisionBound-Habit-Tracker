import { supabase } from '../lib/supabase';
import { CardData } from '../types';

// The API key lives ONLY on the server (the Gemini Edge Function). The browser
// never sees it — it just calls our function, which calls Gemini.
const GEMINI_FN = import.meta.env.VITE_GEMINI_FUNCTION || 'gemini';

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
  try {
    // Trim the card list to the essentials to keep the payload (and tokens) small.
    const cards = cardsList.map(c => ({
      id: c.id,
      text: c.text || c.title,
      category: c.category,
    }));

    const { data, error } = await supabase.functions.invoke(GEMINI_FN, {
      body: { action: 'advice', situation, cards },
    });

    if (error) throw error;
    if (!data || (data as any).error) throw new Error((data as any)?.error || 'No response from AI');

    return data as AIAdviceResponse;
  } catch (error) {
    console.error('Gemini advice error:', error);
    return isDailyLimit(error) ? { ...getFallbackResponse(), coachTip: DAILY_LIMIT_NOTE } : getFallbackResponse();
  }
}

export async function analyzeJournalEntry(entry: string, habitTitle: string): Promise<JournalReflectionResponse> {
  try {
    const { data, error } = await supabase.functions.invoke(GEMINI_FN, {
      body: { action: 'reflection', entry, habitTitle },
    });

    if (error) throw error;
    if (!data || (data as any).error) throw new Error((data as any)?.error || 'No response from AI');

    return data as JournalReflectionResponse;
  } catch (error) {
    console.error('Gemini reflection error:', error);
    return isDailyLimit(error) ? { ...getFallbackReflection(), mirror: DAILY_LIMIT_NOTE } : getFallbackReflection();
  }
}

// The gemini function answers 429 once a user has used up today's AI calls (migration 0005).
const DAILY_LIMIT_NOTE = "You've used today's AI coaching, so this is a standard answer. The AI is back tomorrow.";
const isDailyLimit = (error: unknown) => (error as any)?.context?.status === 429;

function getFallbackResponse(): AIAdviceResponse {
  return {
    industry: 'General Service',
    script: 'I understand how frustrating this is, and I apologize. I will personally take care of this for you immediately.',
    recommendedCardId: '20',
    coachTip: 'When technology fails, always return to the L.A.S.T. protocol.',
  };
}

function getFallbackReflection(): JournalReflectionResponse {
  return {
    mirror: 'You took action to resolve the situation.',
    blindSpot: 'Did you ensure the other person truly felt heard, or did you just fix the mechanical issue?',
    validationScore: 8,
  };
}
