// VisionBound — Gemini Edge Function
// -----------------------------------------------------------------------------
// Runs on Supabase Edge Functions (Deno). It holds the GEMINI_API_KEY as a
// server-side secret so the key NEVER ships to the browser. The app sends the
// user's text here; this function calls Gemini and returns the result.
//
// Deploy from the Supabase dashboard: Edge Functions -> Create a function ->
// name it exactly "gemini" -> paste this file -> Deploy.
// Set the secret: Edge Functions -> Secrets -> add GEMINI_API_KEY.
// Run migration 0005 (the daily AI limit) before deploying: every call needs it.
// -----------------------------------------------------------------------------

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') ?? '';
// gemini-2.5-flash is broadly available and cheap. Override with a GEMINI_MODEL secret.
const MODEL = Deno.env.get('GEMINI_MODEL') ?? 'gemini-2.5-flash';
// AI calls each user gets per day (a normal day is under 20). Override with an AI_DAILY_LIMIT secret.
const DAILY_LIMIT = Number(Deno.env.get('AI_DAILY_LIMIT')) || 50;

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

const REFLECTION_SYSTEM =
  "You are an executive coach holding a mirror to the user's behavior. You value integrity, empathy, and results.";

/** Call the Gemini REST API and return the parsed JSON object from the model. */
async function callGemini(
  systemInstruction: string,
  prompt: string,
  responseSchema: Record<string, unknown>,
): Promise<unknown> {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema,
      },
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Gemini API ${res.status}: ${detail.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned no text');
  return JSON.parse(text);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 1. Require a logged-in user so anonymous visitors cannot burn the AI quota.
    const authHeader = req.headers.get('Authorization') ?? '';
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Not authenticated' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: 'GEMINI_API_KEY secret not set' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 2. Cap what one call can cost. A normal request is about 5,000 characters
    //    (the 33 cards plus a short text); anything far bigger never reaches Gemini.
    const raw = await req.text();
    if (raw.length > 20_000) {
      return new Response(JSON.stringify({ error: 'Request too large' }), {
        status: 413,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 3. Cap what one user can cost per day. The count lives in the database (migration 0005).
    const { data: callsToday, error: limitError } = await supabase.rpc('use_ai_call');
    if (limitError) throw limitError;
    if (callsToday > DAILY_LIMIT) {
      return new Response(JSON.stringify({ error: 'Daily AI limit reached' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const body = JSON.parse(raw);
    const action = body?.action;

    if (action === 'advice') {
      const situation: string = body.situation ?? '';
      const cards = body.cards ?? [];
      const prompt = `
        Situation: "${situation}"

        Task:
        1. Detect the Industry based on the situation text.
        2. Write a professional script (1-2 sentences) that provides both a Good Feeling and a Solution.
        3. Select the best matching Card ID from the list below that helps resolve this situation.
        4. Give a 'Coach Tip' explaining the choice using VisionBound philosophy.

        Cards List:
        ${JSON.stringify(cards)}
      `;
      const result = await callGemini(SYSTEM_PROMPT, prompt, {
        type: 'OBJECT',
        properties: {
          industry: { type: 'STRING' },
          script: { type: 'STRING' },
          recommendedCardId: { type: 'STRING' },
          coachTip: { type: 'STRING' },
        },
        required: ['industry', 'script', 'recommendedCardId', 'coachTip'],
      });
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'reflection') {
      const entry: string = body.entry ?? '';
      const habitTitle: string = body.habitTitle ?? '';
      const prompt = `
        User is journaling about the habit: "${habitTitle}".
        User's Entry: "${entry}"

        Task:
        1. "Mirror": Summarize the user's action and intent in 1 sentence.
        2. "BlindSpot": Identify one potential weakness, missed opportunity, or selfish motivation in their approach. Be challenging but supportive.
        3. "ValidationScore": Rate the quality/integrity of this application from 1-10.
      `;
      const result = await callGemini(REFLECTION_SYSTEM, prompt, {
        type: 'OBJECT',
        properties: {
          mirror: { type: 'STRING' },
          blindSpot: { type: 'STRING' },
          validationScore: { type: 'INTEGER' },
        },
        required: ['mirror', 'blindSpot', 'validationScore'],
      });
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: `Unknown action: ${action}` }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('gemini function error:', err);
    return new Response(JSON.stringify({ error: String(err?.message ?? err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
