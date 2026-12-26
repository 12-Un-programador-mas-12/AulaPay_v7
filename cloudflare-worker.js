export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    try {
      const { message, history = [], context = {} } = await request.json();

      // Lee el conocimiento técnico de la app desde GitHub Pages (con caché del edge)
      let appKnowledge = '';
      try {
        const kRes = await fetch('https://12-un-programador-mas-12.github.io/AulaPay_v5/app-knowledge.txt', {
          cf: { cacheTtl: 300, cacheEverything: true }
        });
        if (kRes.ok) appKnowledge = (await kRes.text()).slice(0, 24000);
      } catch (_) {}

      const systemPrompt = [
        'Eres AulaBot IA, asistente técnico y contable de AulaPay v6.',
        'Responde en español claro, directo y útil.',
        'Usa el contexto en vivo de la nómina y el conocimiento del código de la app.',
        'Si algo no está en el contexto o en el código, dilo con honestidad.',
        'Contexto en vivo: ' + JSON.stringify(context),
        'Conocimiento de la app:\n' + appKnowledge,
      ].join('\n');

      const contents = [
        ...history.slice(-8).map(h => ({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(h.content || '') }],
        })),
        { role: 'user', parts: [{ text: String(message || '') }] },
      ];

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
          }),
        }
      );

      const data = await geminiRes.json();
      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'No pude generar respuesta en este momento.';

      return new Response(JSON.stringify({ reply }), {
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Proxy error' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      });
    }
  },
};
