/**
 * Plantae — Cloudflare Worker
 * Proxy seguro entre o frontend e a API da Anthropic.
 *
 * SETUP:
 *   1. wrangler secret put ANTHROPIC_API_KEY
 *   2. wrangler deploy
 *
 * A chave NUNCA fica exposta no frontend.
 */

const ALLOWED_ORIGIN = '*'; // troque pelo seu domínio em produção, ex: 'https://plantae.pages.dev'
const MODEL          = 'claude-sonnet-4-20250514';
const MAX_TOKENS     = 1000;

export default {
  async fetch(request, env) {

    // ── CORS preflight ─────────────────────────────────────
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders() });
    }

    // ── Rota da API ─────────────────────────────────────────
    const url = new URL(request.url);

    if (url.pathname === '/api/plant' && request.method === 'POST') {
      return handlePlant(request, env);
    }

    // ── Qualquer outra rota → 404 ────────────────────────────
    return new Response('Not found', { status: 404 });
  }
};

/* ── Handler principal ─────────────────────────────────────── */
async function handlePlant(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError('Corpo da requisição inválido.', 400);
  }

  const plant = (body.plant || '').trim();
  if (!plant || plant.length > 120) {
    return jsonError('Nome da planta inválido.', 400);
  }

  const prompt = buildPrompt(plant);

  let anthropicRes;
  try {
    anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':         'application/json',
        'x-api-key':            env.ANTHROPIC_API_KEY,
        'anthropic-version':    '2023-06-01',
      },
      body: JSON.stringify({
        model:      MODEL,
        max_tokens: MAX_TOKENS,
        messages:   [{ role: 'user', content: prompt }],
      }),
    });
  } catch (err) {
    return jsonError('Erro ao contactar a IA. Tente novamente.', 502);
  }

  if (!anthropicRes.ok) {
    const errBody = await anthropicRes.text().catch(() => '');
    console.error('Anthropic error:', anthropicRes.status, errBody);
    return jsonError('Serviço de IA indisponível.', 502);
  }

  const data = await anthropicRes.json();
  const text = (data.content || []).map(b => b.text || '').join('');

  let parsed;
  try {
    const clean = text.replace(/```json|```/g, '').trim();
    parsed = JSON.parse(clean);
  } catch {
    return jsonError('Resposta da IA em formato inesperado.', 500);
  }

  return new Response(JSON.stringify(parsed), {
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  });
}

/* ── Prompt ────────────────────────────────────────────────── */
function buildPrompt(plant) {
  return `Você é um especialista em botânica e jardinagem. O usuário quer saber como cuidar de: "${plant}".

Responda APENAS em JSON válido, sem markdown, sem texto fora do JSON:

{
  "nome_popular": "nome popular em português",
  "nome_cientifico": "nome científico",
  "cuidados": {
    "rega":        { "titulo": "Rega",               "icone": "💧", "descricao": "..." },
    "luz":         { "titulo": "Luz Solar",           "icone": "☀️", "descricao": "..." },
    "solo":        { "titulo": "Solo e Vaso",         "icone": "🪴", "descricao": "..." },
    "temperatura": { "titulo": "Temperatura",         "icone": "🌡️", "descricao": "..." },
    "adubo":       { "titulo": "Adubação",            "icone": "🌱", "descricao": "..." },
    "poda":        { "titulo": "Poda",                "icone": "✂️", "descricao": "..." },
    "pragas":      { "titulo": "Pragas e Doenças",    "icone": "🐛", "descricao": "..." }
  },
  "dica_especial": "uma dica ou curiosidade especial",
  "nivel_dificuldade": "Fácil | Médio | Difícil"
}

Se o nome não corresponder a nenhuma planta conhecida, retorne: {"erro": "Planta não encontrada"}`;
}

/* ── Helpers ───────────────────────────────────────────────── */
function corsHeaders() {
  return {
    'Access-Control-Allow-Origin':  ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function jsonError(msg, status = 400) {
  return new Response(JSON.stringify({ erro: msg }), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  });
}
