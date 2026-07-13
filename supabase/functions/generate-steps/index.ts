// Deploy with: supabase functions deploy generate-steps
// Set your key with: supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
//
// This function runs server-side so the Anthropic API key never ships
// inside the mobile app. Supabase verifies the caller's auth JWT
// automatically before this code runs (function is deployed with
// verify_jwt = true by default), so only signed-in users can call it.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY')!;

const SYSTEM_PROMPT = `You help people with ADHD break a household chore into a short sequence of small, concrete steps.

Rules for good steps:
- Each step is one single physical action, phrased as an instruction ("Pick up all clothes from the floor and put them in the hamper"), never vague ("Tidy the room").
- The FIRST step must have almost no activation energy (e.g. "Get a trash bag from under the sink"), to make starting easy.
- Steps should be small enough to finish in a few minutes each. Split anything that would take more than ~10 minutes.
- Usually produce 4 to 10 steps. Fewer for tiny tasks, more for big ones.
- If the person gave extra context (low energy, time limit, etc), adapt the steps to that - e.g. fewer/smaller steps, or skip non-essential parts.
- Keep language plain, warm, and specific. No motivational filler, no "you've got this" - just clear instructions.
- Respond with ONLY a JSON array, no other text, no markdown fences. Each item: {"content": string, "estimated_minutes": number|null}`;

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const { title, context_note } = await req.json();
    if (!title || typeof title !== 'string') {
      return new Response(JSON.stringify({ error: 'title is required' }), { status: 400 });
    }

    const userPrompt = context_note
      ? `Task: ${title}\nContext: ${context_note}`
      : `Task: ${title}`;

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return new Response(JSON.stringify({ error: `Anthropic API error: ${errText}` }), {
        status: 502,
      });
    }

    const data = await res.json();
    const rawText = data.content?.[0]?.text ?? '[]';
    const cleaned = rawText.replace(/```json|```/g, '').trim();

    let steps;
    try {
      steps = JSON.parse(cleaned);
    } catch {
      return new Response(JSON.stringify({ error: 'Could not parse AI response' }), {
        status: 502,
      });
    }

    return new Response(JSON.stringify({ steps }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});
