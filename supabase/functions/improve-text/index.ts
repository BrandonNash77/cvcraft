// Supabase Edge Function. Set the secrets ANTHROPIC_API_KEY and ALLOWED_ORIGIN; keep JWT verification on
// and add per-user rate limiting before opening it to the public.
declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Promise<Response>): void };

const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? '',
  'Access-Control-Allow-Headers': 'authorization, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const { text } = await req.json();
  if (typeof text !== 'string' || !text.trim() || text.length > 3000)
    return new Response('Invalid text', { status: 400, headers: cors });
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-haiku-5-5', max_tokens: 1000,
      system: 'Improve the grammar, clarity and action verbs of this CV text. Never add qualifications, numbers, employers, achievements or certifications that are not in it. Reply in the same language as the text (English or French). Return only the rewritten text.',
      messages: [{ role: 'user', content: text }],
    }),
  });
  if (!res.ok) return new Response('Upstream error', { status: 502, headers: cors });
  const json = await res.json();
  return Response.json({ text: json.content?.[0]?.text ?? '' }, { headers: cors });
});
