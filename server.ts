import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const app = express();
app.use(express.json({ limit: '15mb' }));

const wasteClassificationSchema = {
  type: Type.OBJECT,
  properties: {
    itemName: {
      type: Type.STRING,
      description: 'Short clear name of the detected waste item (e.g., "Botol Plastik PET" or "PET Plastic Bottle").',
    },
    materialDetail: {
      type: Type.STRING,
      description: 'Detailed material & resin/type description (e.g., "Wadah Minuman Kemasan Polietilena Tereftalat (Kode 1)").',
    },
    targetCode: {
      type: Type.STRING,
      description: 'Short technical target label for scanner HUD (e.g., "PET-1 (Polietilena Tereftalat)").',
    },
    category: {
      type: Type.STRING,
      enum: ['Organik', 'Anorganik', 'Limbah B3', 'Residu'],
      description: 'Waste classification category according to Indonesian national waste sorting standards.',
    },
    binColor: {
      type: Type.STRING,
      enum: ['Hijau', 'Kuning', 'Merah', 'Abu-abu'],
      description: 'Standard Indonesian waste bin color: Hijau (Organik), Kuning (Anorganik), Merah (Limbah B3), Abu-abu (Residu).',
    },
    confidence: {
      type: Type.NUMBER,
      description: 'Confidence score percentage between 75 and 99.9.',
    },
    handlingSteps: {
      type: Type.STRING,
      description: 'Practical 1-2 sentence action steps before disposing or recycling.',
    },
    destinationBinTitle: {
      type: Type.STRING,
      description: 'Short title for the destination bin card (e.g., "Tong Kuning: Daur Ulang Anorganik").',
    },
    destinationBinNote: {
      type: Type.STRING,
      description: 'Concise preparation tip for facility acceptance.',
    },
    estimatedWeightKg: {
      type: Type.NUMBER,
      description: 'Typical single-item or batch weight in kilograms (e.g. 0.2 to 2.0).',
    },
    co2SavedKg: {
      type: Type.NUMBER,
      description: 'Estimated kg of CO2e emissions avoided by proper sorting/recycling.',
    },
    pointsReward: {
      type: Type.INTEGER,
      description: 'EcoPoints reward between 15 and 100.',
    },
  },
  required: [
    'itemName',
    'materialDetail',
    'targetCode',
    'category',
    'binColor',
    'confidence',
    'handlingSteps',
    'destinationBinTitle',
    'destinationBinNote',
    'estimatedWeightKg',
    'co2SavedKg',
    'pointsReward',
  ],
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/analyze-waste', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY belum dikonfigurasi pada server. Silakan atur di panel Secrets.',
      });
    }

    const { imageBase64, mimeType, itemHint, lang } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      itemHint?: string;
      lang?: 'id' | 'en';
    };

    const outputLang = lang === 'en' ? 'English' : 'Bahasa Indonesia';

    if (!imageBase64 && !itemHint) {
      return res.status(400).json({
        error: lang === 'en' ? 'Provide an image or item description to analyze.' : 'Sertakan gambar atau nama sampah untuk dianalisis.',
      });
    }

    const systemInstruction = `You are EcoLens AI, a precision waste-sorting vision and environmental engineering system for EcoSort Indonesia.
Classify household waste into one of four Indonesian national categories:
- "Organik" (binColor: "Hijau") — food scraps, leaves, coffee grounds, fruit peels, compostables.
- "Anorganik" (binColor: "Kuning") — PET/HDPE/PP plastics, cardboard, paper, aluminum cans, glass bottles, clean packaging.
- "Limbah B3" (binColor: "Merah") — batteries, CFL/LED lamps, e-waste, aerosol cans, expired medicine, paint/chemicals, motor oil.
- "Residu" (binColor: "Abu-abu") — soiled diapers, cigarette butts, multi-layer contaminated foil/tissue that cannot be recycled.

Write all text fields (itemName, materialDetail, targetCode, handlingSteps, destinationBinTitle, destinationBinNote) in ${outputLang}.
Keep category strictly one of: "Organik", "Anorganik", "Limbah B3", "Residu".
Keep binColor strictly one of: "Hijau", "Kuning", "Merah", "Abu-abu".
Be accurate, practical, and concise.`;

    const parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> = [];

    if (imageBase64) {
      const cleanedBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      parts.push({
        inlineData: {
          mimeType: mimeType || 'image/jpeg',
          data: cleanedBase64,
        },
      });
    }

    parts.push({
      text: itemHint
        ? `Identify and classify this waste item for EcoSort: "${itemHint}". ${imageBase64 ? 'Use the attached image as primary visual evidence.' : ''}`
        : 'Analyze the waste item shown in this image and provide exact sorting instructions and EcoPoints estimation.',
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: wasteClassificationSchema,
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return res.status(502).json({
        error: lang === 'en' ? 'Empty response from EcoLens AI.' : 'Respons kosong dari EcoLens AI.',
      });
    }

    const parsed = JSON.parse(rawText);
    return res.json(parsed);
  } catch (err: unknown) {
    console.error('EcoLens AI error:', err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      return res.status(403).json({
        error: 'API key Gemini tidak valid atau ditolak. Periksa pengaturan di panel Settings > Secrets.',
      });
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      return res.status(429).json({
        error: 'Kuota API Gemini sedang penuh. Coba beberapa saat lagi.',
      });
    }
    return res.status(500).json({
      error: `Gagal menganalisis sampah: ${message}`,
    });
  }
});

async function startServer() {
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
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EcoSort server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
