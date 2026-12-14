import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. Mysterious Opening Video Narration (100% spoiler-free — NEVER mentions birthday!)
app.post('/api/gemini/mystery-prologue', async (req, res) => {
  try {
    const rawName = typeof req.body?.seekerName === 'string' ? req.body.seekerName : 'Seeker';
    const seekerName = rawName.trim().slice(0, 48) || 'Seeker';

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Generate a suspenseful, mysterious 4-scene opening video script for an ancient Indian royal fortress treasure-hunt game called "KKBG" addressed to a brave seeker named "${seekerName}".

STRICT RULE: NEVER mention birthday, cake, celebration, gift, friend, or wishes. Keep it 100% dark royal mystery, ancient vaults, nine legendary keys, hidden traps, and forbidden treasure.
Mix crisp cinematic English titles with evocative Hinglish (Hindi/Urdu in Latin script) whispers. Keep every line punchy and short so it fits cleanly on a widescreen movie screen.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            openingWhisper: {
              type: Type.STRING,
              description: 'One eerie 12-word Hinglish mystery whisper about the sealed palace awakening for the seeker.',
            },
            scenes: {
              type: Type.ARRAY,
              description: 'Exactly 4 suspense thriller trailer scenes.',
              items: {
                type: Type.OBJECT,
                properties: {
                  headline: {
                    type: Type.STRING,
                    description: 'Short 2-4 word uppercase cinema title.',
                  },
                  subtitle: {
                    type: Type.STRING,
                    description: 'Short evocative 8-14 word Hinglish suspense caption.',
                  },
                },
                required: ['headline', 'subtitle'],
              },
            },
            finalHook: {
              type: Type.STRING,
              description: 'One thrilling final Hinglish line daring the seeker to unite all nine golden keys.',
            },
          },
          required: ['openingWhisper', 'scenes', 'finalHook'],
        },
      },
    });

    const jsonText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(jsonText);
    res.json({ ok: true, data: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate mysterious prologue.';
    res.status(500).json({ ok: false, error: message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KKBG server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
