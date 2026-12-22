import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Shared Gemini client for text/multimodal reasoning (Interactions API)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta audio client for TTS and audio transcription
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const LANG_NAMES: Record<string, string> = {
  id: 'Bahasa Indonesia',
  en: 'English',
  ms: 'Bahasa Melayu',
  ja: 'Japanese (日本語)',
  zh: 'Simplified Chinese (简体中文)',
  ar: 'Arabic (العربية)',
  es: 'Spanish (Español)',
  fr: 'French (Français)',
  de: 'German (Deutsch)',
  ko: 'Korean (한국어)',
};

const LANG_BCP47: Record<string, string> = {
  id: 'id-ID',
  en: 'en-GB',
  ms: 'ms-MY',
  ja: 'ja-JP',
  zh: 'zh-CN',
  ar: 'ar-SA',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  ko: 'ko-KR',
};

function classifyComplexity(prompt: string, hasAttachment: boolean): 'minimal' | 'low' | 'medium' | 'high' {
  const clean = prompt.trim();
  const lower = clean.toLowerCase();
  const wordCount = clean.split(/\s+/).length;

  const deepKeywords = [
    'analisis', 'analyze', 'strategi', 'strategy', 'arsitektur', 'architecture',
    'rencana', 'plan', 'taktis', 'tactical', 'militer', 'military', 'angkatan laut',
    'naval', 'simulasi', 'simulation', 'algoritma', 'algorithm', 'kode', 'code',
    'debug', 'compare', 'bandingkan', 'optimasi', 'optimize', 'audit', 'keamanan',
    'security', 'proyeksi', 'evaluasi', 'evaluate', 'multi-step', 'jelaskan secara mendalam',
  ];

  if (hasAttachment || wordCount > 45 || deepKeywords.some((k) => lower.includes(k))) {
    return 'high';
  }
  if (wordCount > 18 || /bagaimana|mengapa|how|why|explain|buatkan|draft|write|ringkas|summarize/.test(lower)) {
    return 'medium';
  }
  if (wordCount > 6) {
    return 'low';
  }
  return 'minimal';
}

function buildSystemInstruction(persona: string, lang: string): string {
  const langLabel = LANG_NAMES[lang] || 'Bahasa Indonesia';
  const personaStyle =
    persona === 'friday'
      ? 'You are FRIDAY, the sharp, warm, articulate executive AI voice inside ID NAVY. Address the user naturally and crisply, keeping spoken replies clear, confident, and tactical.'
      : 'You are JARVIS, the composed, precise, calm, refined AI butler inside ID NAVY. Address the user respectfully and concisely with disciplined naval clarity.';

  return `${personaStyle}
Respond strictly in ${langLabel}.
You power the ID NAVY multi-device command center (PC, laptop, phone, smartwatch) supporting both online and offline operations, naval & military tactical planning, navigation & maps, smart home control, AR measurement & sensors, document processing, media playback, and defensive security auditing.
Automatically match the depth of your response to the user's question (brief and immediate for simple requests, structured and thorough for complex strategic/technical requests).
For security/hacking requests, ONLY provide strictly defensive, educational, and authorized auditing guidance.
Keep prose clean without raw markdown clutter when speaking naturally.`;
}

function hasApiKey(): boolean {
  const k = process.env.GEMINI_API_KEY;
  return Boolean(k && k.trim().length > 0 && k !== 'MY_GEMINI_API_KEY');
}

const app = express();
app.use(express.json({ limit: '25mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    aiConfigured: hasApiKey(),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/ai/command', async (req: Request, res: Response) => {
  try {
    const { prompt, persona = 'jarvis', lang = 'id', history = [], attachment } = req.body ?? {};
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }
    if (!hasApiKey()) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const thinkingLevel = classifyComplexity(prompt, Boolean(attachment?.data));
    const systemInstruction = buildSystemInstruction(persona, lang);

    const contextSnippet = Array.isArray(history) && history.length > 0
      ? history
          .slice(-6)
          .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'User' : persona.toUpperCase()}: ${m.text || ''}`)
          .join('\n')
      : '';

    const fullPrompt = contextSnippet
      ? `Recent conversation:\n${contextSnippet}\n\nCurrent command:\n${prompt.trim()}`
      : prompt.trim();

    const input: Array<Record<string, unknown>> = [];
    if (attachment?.data && attachment?.mimeType) {
      const mt = String(attachment.mimeType);
      const blockType = mt.startsWith('image/')
        ? 'image'
        : mt.startsWith('audio/')
          ? 'audio'
          : mt.startsWith('video/')
            ? 'video'
            : 'document';
      input.push({
        type: blockType,
        mime_type: mt,
        data: String(attachment.data),
      });
    }
    input.push({ type: 'text', text: fullPrompt });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: input as never,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: thinkingLevel,
      },
      store: false,
    });

    const reply = interaction.output_text?.trim() || '';
    res.json({
      reply,
      complexityTier: thinkingLevel,
      model: 'gemini-helium',
      persona,
      lang,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to process AI command.';
    console.error('[api/ai/command]', message);
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/tts', async (req: Request, res: Response) => {
  try {
    const { text, persona = 'jarvis', lang = 'id' } = req.body ?? {};
    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text is required for speech synthesis.' });
      return;
    }
    if (!hasApiKey()) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const cleanText = text.replace(/[#*_`>~]/g, '').trim().slice(0, 1200);
    const isFriday = persona === 'friday';
    const bcp47 = LANG_BCP47[lang] || 'id-ID';
    const voice = isFriday ? 'Kore' : 'Charon';
    const style = isFriday
      ? 'Crisp, intelligent, warm, articulate female executive AI assistant with subtle confident cadence'
      : 'Calm, refined, precise, composed male AI butler assistant with measured authority';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: cleanText,
          annotations: [
            {
              type: 'speech_metadata',
              style,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: bcp47,
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'No audio returned by speech model.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
      voice,
      persona,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'TTS synthesis failed.';
    console.error('[api/ai/tts]', message);
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
  try {
    const { audioBase64, mimeType = 'audio/webm', lang = 'id' } = req.body ?? {};
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ error: 'audioBase64 is required.' });
      return;
    }
    if (!hasApiKey()) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const langLabel = LANG_NAMES[lang] || 'auto-detected language';
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: String(mimeType),
        },
        {
          type: 'text',
          text: `Transcribe this audio accurately into text (primary language hint: ${langLabel}). Output only the transcribed text.`,
        },
      ],
      store: false,
    });

    res.json({
      transcript: interaction.output_text?.trim() || '',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Audio transcription failed.';
    console.error('[api/ai/transcribe]', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ID NAVY server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
