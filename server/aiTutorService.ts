import { GoogleGenAI } from '@google/genai';

export interface TutorRequestBody {
  message: string;
  history?: { role: 'user' | 'assistant'; content: string }[];
  language?: 'English' | 'Bengali' | 'Hindi';
  board?: string;
  classLevel?: number;
  subject?: string;
}

export interface TutorResponsePayload {
  reply: string;
  model: string;
  language: string;
}

// Simple in-memory sliding window rate limiter (20 requests / minute per key)
const rateBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;

export function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(clientKey) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(clientKey, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(clientKey, recent);
  return true;
}

export async function generateTutorReply(
  body: TutorRequestBody,
  clientKey = 'default'
): Promise<{ status: number; data: TutorResponsePayload | { error: string; code: string } }> {
  if (!checkRateLimit(clientKey)) {
    return {
      status: 429,
      data: {
        error: 'Rate limit reached. Please wait a minute before asking another question.',
        code: 'RATE_LIMITED',
      },
    };
  }

  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!rawMessage || rawMessage.length > 2000) {
    return {
      status: 400,
      data: {
        error: 'Please enter a clear question between 1 and 2000 characters.',
        code: 'INVALID_INPUT',
      },
    };
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      status: 503,
      data: {
        error:
          'SOUL AI Tutor is not configured yet. Add GEMINI_API_KEY in AI Studio Secrets or Vercel Environment Variables to enable live AI tutoring.',
        code: 'AI_NOT_CONFIGURED',
      },
    };
  }

  const language = body.language ?? 'English';
  const board = body.board ?? 'WBBSE / CBSE / ICSE';
  const classLevel = body.classLevel ? `Class ${body.classLevel}` : 'Classes 1–12';
  const subject = body.subject ? `Subject focus: ${body.subject}.` : '';

  const systemInstruction = [
    'You are SOUL AI Tutor, an encouraging, age-appropriate educational tutor for Indian school students (Classes 1–12 across WBBSE, CBSE, and ICSE).',
    `Respond primarily in ${language}. If the student writes in Bengali or Hindi, honor their selected language cleanly.`,
    `Student context: ${board}, ${classLevel}. ${subject}`,
    'Pedagogical rules:',
    '1. Explain concepts clearly with step-by-step reasoning and relatable everyday examples.',
    '2. For mathematics or science problems, guide the student through each step rather than dumping bare final answers to graded tests.',
    '3. If a student appears to be pasting a live graded exam question asking only for an option letter, encourage understanding by explaining the underlying concept and asking them to reason through the step.',
    '4. Keep all explanations safe, respectful, factual, and tailored to school-age learners.',
    '5. When helpful, conclude with one short practice check question so the student can test their understanding.',
  ].join('\n');

  const safeHistory = Array.isArray(body.history)
    ? body.history
        .slice(-10)
        .filter((m) => m && typeof m.content === 'string' && (m.role === 'user' || m.role === 'assistant'))
        .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content.slice(0, 1500)}`)
        .join('\n\n')
    : '';

  const promptContents = safeHistory
    ? `Previous conversation:\n${safeHistory}\n\nStudent's new question:\n${rawMessage}`
    : rawMessage;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptContents,
      config: {
        systemInstruction,
      },
    });

    const replyText = response.text?.trim();
    if (!replyText) {
      return {
        status: 502,
        data: {
          error: 'The AI tutor returned an empty response. Please try rephrasing your question.',
          code: 'EMPTY_RESPONSE',
        },
      };
    }

    return {
      status: 200,
      data: {
        reply: replyText,
        model: 'gemini-4-hydrogen',
        language,
      },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected AI service error';
    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
      return {
        status: 502,
        data: {
          error: 'The configured GEMINI_API_KEY was rejected by the AI provider. Please verify your key in Settings > Secrets or Vercel Environment Variables.',
          code: 'PROVIDER_AUTH_ERROR',
        },
      };
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      return {
        status: 429,
        data: {
          error: 'AI provider quota temporarily exceeded. Please wait a moment and try again.',
          code: 'PROVIDER_QUOTA_EXCEEDED',
        },
      };
    }
    return {
      status: 500,
      data: {
        error: `AI Tutor service error: ${message}`,
        code: 'AI_SERVICE_ERROR',
      },
    };
  }
}
