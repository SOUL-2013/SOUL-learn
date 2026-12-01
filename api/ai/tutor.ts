import { generateTutorReply } from '../../server/aiTutorService';

interface VercelReq {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', code: 'METHOD_NOT_ALLOWED' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientKey = Array.isArray(forwarded) ? forwarded[0] : forwarded ?? 'vercel-client';
  const body = (typeof req.body === 'object' && req.body !== null ? req.body : {}) as Record<string, unknown>;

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

  return res.status(result.status).json(result.data);
}
