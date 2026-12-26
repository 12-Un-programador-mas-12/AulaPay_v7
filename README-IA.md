# AulaPay v6 — Guía rápida para GitHub Pages + Chatbot IA con conocimiento de la app

## 1. Subir a GitHub
Descomprime `AulaPay-v6-ai-ready.zip` y sube los archivos sueltos a la raíz de tu repositorio:
- `index.html`
- `manifest.json`
- `sw.js`
- `icon.svg`
- `bonos-oficiales.json`
- `app-knowledge.txt`
- `code-index.json`

(El archivo `cloudflare-worker.js` es una plantilla para tu backend; no hace falta servirlo como parte de la PWA.)

## 2. Conectar el Chatbot IA a un LLM real + conocimiento de toda la app
1. Crea un **Cloudflare Worker** (o Vercel/Node backend) pegando `cloudflare-worker.js`.
2. Guarda tu clave de Gemini como secreto `GEMINI_API_KEY` (nunca la pongas en `index.html`).
3. En `index.html`, asigna la URL de tu Worker a `AULAPAY_AI_PROXY_URL` (`https://aulapay-ia.estebanrafaelromero2023.workers.dev`).
4. Cada vez que actualices la app, regenera `app-knowledge.txt` y `code-index.json` para que el Worker lea la versión más reciente.
