import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

interface MuseResponsePayload {
  boardTitle: string;
  aestheticInterpretation: string;
  moodDescription: string;
  colorPalette: Array<{ hex: string; name: string; role: string }>;
  imageKeywords: string[];
  recommendedVisualElements: string[];
  typographySuggestions: {
    headingFont: string;
    bodyFont: string;
    pairingRationale: string;
  };
  relatedCategories: string[];
  suggestedBoardStructure: Array<{
    zone: string;
    elementType: 'image' | 'heading' | 'note' | 'swatch' | 'quote';
    content: string;
  }>;
  noteQuote: string;
}

function validateMusePayload(raw: unknown): MuseResponsePayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Muse returned an invalid structured payload.');
  }
  const obj = raw as Record<string, unknown>;
  const boardTitle = typeof obj.boardTitle === 'string' && obj.boardTitle.trim() ? obj.boardTitle.trim().slice(0, 90) : 'Untitled Aesthetic Direction';
  const aestheticInterpretation = typeof obj.aestheticInterpretation === 'string' ? obj.aestheticInterpretation.trim() : '';
  const moodDescription = typeof obj.moodDescription === 'string' ? obj.moodDescription.trim() : '';
  const noteQuote = typeof obj.noteQuote === 'string' ? obj.noteQuote.trim() : 'Curate only what resonates.';

  const colorPalette = Array.isArray(obj.colorPalette)
    ? obj.colorPalette
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .slice(0, 6)
        .map((c) => ({
          hex: typeof c.hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c.hex.trim()) ? c.hex.trim().toUpperCase() : '#C5A6A0',
          name: typeof c.name === 'string' ? c.name.trim().slice(0, 40) : 'Neutral Tone',
          role: typeof c.role === 'string' ? c.role.trim().slice(0, 40) : 'Accent',
        }))
    : [];

  const imageKeywords = Array.isArray(obj.imageKeywords)
    ? obj.imageKeywords.filter((k): k is string => typeof k === 'string' && k.trim().length > 0).slice(0, 8)
    : [];

  const recommendedVisualElements = Array.isArray(obj.recommendedVisualElements)
    ? obj.recommendedVisualElements.filter((k): k is string => typeof k === 'string' && k.trim().length > 0).slice(0, 8)
    : [];

  const typoRaw = (obj.typographySuggestions && typeof obj.typographySuggestions === 'object'
    ? obj.typographySuggestions
    : {}) as Record<string, unknown>;

  const typographySuggestions = {
    headingFont: typeof typoRaw.headingFont === 'string' ? typoRaw.headingFont.trim() : 'Cormorant Garamond',
    bodyFont: typeof typoRaw.bodyFont === 'string' ? typoRaw.bodyFont.trim() : 'DM Sans',
    pairingRationale: typeof typoRaw.pairingRationale === 'string' ? typoRaw.pairingRationale.trim() : 'Editorial serif contrast paired with clean humanist sans.',
  };

  const relatedCategories = Array.isArray(obj.relatedCategories)
    ? obj.relatedCategories.filter((c): c is string => typeof c === 'string' && c.trim().length > 0).slice(0, 6)
    : [];

  const allowedTypes = new Set(['image', 'heading', 'note', 'swatch', 'quote']);
  const suggestedBoardStructure = Array.isArray(obj.suggestedBoardStructure)
    ? obj.suggestedBoardStructure
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 6)
        .map((s) => ({
          zone: typeof s.zone === 'string' ? s.zone.trim().slice(0, 50) : 'Focal Area',
          elementType: (typeof s.elementType === 'string' && allowedTypes.has(s.elementType) ? s.elementType : 'note') as 'image' | 'heading' | 'note' | 'swatch' | 'quote',
          content: typeof s.content === 'string' ? s.content.trim().slice(0, 200) : '',
        }))
    : [];

  if (!aestheticInterpretation || colorPalette.length === 0) {
    throw new Error('Muse response was incomplete.');
  }

  return {
    boardTitle,
    aestheticInterpretation,
    moodDescription,
    colorPalette,
    imageKeywords,
    recommendedVisualElements,
    typographySuggestions,
    relatedCategories,
    suggestedBoardStructure,
    noteQuote,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, aiConfigured: Boolean(getGeminiClient()) });
  });

  app.post('/api/muse/inspire', async (req: Request, res: Response) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      const moodBias = typeof req.body?.moodBias === 'string' ? req.body.moodBias.trim() : '';

      if (!prompt || prompt.length < 3 || prompt.length > 800) {
        res.status(400).json({ error: 'Please describe your aesthetic vision in 3 to 800 characters.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Muse AI requires a configured GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const categoriesList = [
        'Coquette', 'Old Money', 'Dark Academia', 'Light Academia', 'Cottagecore',
        'Minimalist', 'Clean Girl', 'Vintage', 'Y2K', 'Cyberpunk', 'Streetwear',
        'Interior Design', 'Architecture', 'Nature', 'Photography', 'Fashion',
        'Art & Illustration', 'Travel', 'Typography', 'Color Inspiration',
      ].join(', ');

      const fullPrompt = [
        `User creative vision: "${prompt}"`,
        moodBias ? `Preferred style direction: ${moodBias}` : '',
        `Choose relatedCategories strictly from: ${categoriesList}.`,
        'Provide exact 6-digit HEX codes (like #EAD8D5) for a cohesive 5-color palette, evocative editorial prose, practical search keywords, concrete visual elements/textures, typography pairing, and a 4-6 step mood board layout structure.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: {
          systemInstruction:
            'You are Muse, the poetic yet deeply practical creative director of MOODLY, an editorial visual mood board studio. Return rich, tasteful, non-generic aesthetic direction in strict JSON matching the schema. Never invent fake file URLs.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              boardTitle: { type: Type.STRING, description: 'Short evocative title for the mood board (2-5 words).' },
              aestheticInterpretation: { type: Type.STRING, description: 'Editorial interpretation of the aesthetic (2-3 sentences).' },
              moodDescription: { type: Type.STRING, description: 'Sensory atmosphere description covering light, texture, and feeling.' },
              colorPalette: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hex: { type: Type.STRING, description: '6-digit HEX color starting with #.' },
                    name: { type: Type.STRING, description: 'Poetic color name.' },
                    role: { type: Type.STRING, description: 'Canvas, Surface, Primary Accent, Secondary, or Shadow.' },
                  },
                  required: ['hex', 'name', 'role'],
                },
              },
              imageKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '6 curated visual search keywords or photographic subjects.',
              },
              recommendedVisualElements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '5 tactile materials, objects, or lighting motifs to include.',
              },
              typographySuggestions: {
                type: Type.OBJECT,
                properties: {
                  headingFont: { type: Type.STRING },
                  bodyFont: { type: Type.STRING },
                  pairingRationale: { type: Type.STRING },
                },
                required: ['headingFont', 'bodyFont', 'pairingRationale'],
              },
              relatedCategories: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              suggestedBoardStructure: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    zone: { type: Type.STRING },
                    elementType: { type: Type.STRING },
                    content: { type: Type.STRING },
                  },
                  required: ['zone', 'elementType', 'content'],
                },
              },
              noteQuote: { type: Type.STRING, description: 'A short editorial sticky-note quote capturing the mood.' },
            },
            required: [
              'boardTitle',
              'aestheticInterpretation',
              'moodDescription',
              'colorPalette',
              'imageKeywords',
              'recommendedVisualElements',
              'typographySuggestions',
              'relatedCategories',
              'suggestedBoardStructure',
              'noteQuote',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      const validated = validateMusePayload(parsed);
      res.json(validated);
    } catch (error) {
      console.error('Muse API error:', error);
      const message = error instanceof Error ? error.message : 'Unable to generate aesthetic guidance right now.';
      res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build artifacts not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MOODLY server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
