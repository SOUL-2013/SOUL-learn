import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateTutorReply } from './server/aiTutorService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'SOUL Learn',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/ai/tutor', async (req, res) => {
    const clientKey = req.ip || 'express-client';
    const body = req.body ?? {};
    const result = await generateTutorReply(
      {
        message: typeof body.message === 'string' ? body.message : '',
        history: Array.isArray(body.history) ? body.history : [],
        language:
          body.language === 'Bengali' || body.language === 'Hindi' || body.language === 'English'
            ? body.language
            : 'English',
        board: typeof body.board === 'string' ? body.board : undefined,
        classLevel: typeof body.classLevel === 'number' ? body.classLevel : undefined,
        subject: typeof body.subject === 'string' ? body.subject : undefined,
      },
      clientKey
    );
    res.status(result.status).json(result.data);
  });

  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SOUL Learn server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SOUL Learn server:', err);
  process.exit(1);
});
