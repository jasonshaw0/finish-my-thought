import { buildImagePrompt, buildPlannerPrompt } from './promptBuilder';
import { dataUrlToBase64 } from './imageUtils';
import type { AppSettings, CanvasMetadata, PlannerResponse } from '../types/app';

type GeminiPart = {
  text?: string;
  inlineData?: {
    mimeType?: string;
    data?: string;
  };
};

type GeminiResponse = {
  candidates?: Array<{
    finishReason?: string;
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  promptFeedback?: {
    blockReason?: string;
  };
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
};

export class GeminiError extends Error {
  readonly code:
    | 'missing-api-key'
    | 'invalid-api-key'
    | 'rate-limit'
    | 'no-image'
    | 'safety-block'
    | 'network'
    | 'cancelled'
    | 'bad-response';

  constructor(
    message: string,
    code:
      | 'missing-api-key'
      | 'invalid-api-key'
      | 'rate-limit'
      | 'no-image'
      | 'safety-block'
      | 'network'
      | 'cancelled'
      | 'bad-response',
  ) {
    super(message);
    this.name = 'GeminiError';
    this.code = code;
  }
}

export async function runPlanner({
  settings,
  canvasDataUrl,
  canvasMetadata,
  signal,
}: {
  settings: AppSettings;
  canvasDataUrl: string;
  canvasMetadata: CanvasMetadata;
  signal?: AbortSignal;
}): Promise<PlannerResponse> {
  assertApiKey(settings.apiKey);
  const response = await generateContent({
    apiKey: settings.apiKey,
    model: settings.reasoningModel,
    signal,
    body: {
      contents: [
        {
          role: 'user',
          parts: [
            { text: buildPlannerPrompt(settings, canvasMetadata) },
            { inlineData: { mimeType: 'image/png', data: dataUrlToBase64(canvasDataUrl) } },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    },
  });

  const text = collectText(response);
  return parsePlannerResponse(text);
}

export async function generateContinuation({
  settings,
  canvasDataUrl,
  plannerResponse,
  userAnswer,
  signal,
}: {
  settings: AppSettings;
  canvasDataUrl: string;
  plannerResponse?: PlannerResponse | null;
  userAnswer?: string;
  signal?: AbortSignal;
}): Promise<string> {
  assertApiKey(settings.apiKey);
  const response = await generateContent({
    apiKey: settings.apiKey,
    model: settings.imageModel,
    signal,
    body: {
      contents: [
        {
          role: 'user',
          parts: [
            { text: buildImagePrompt(settings, plannerResponse, userAnswer) },
            { inlineData: { mimeType: 'image/png', data: dataUrlToBase64(canvasDataUrl) } },
          ],
        },
      ],
    },
  });

  const imagePart = response.candidates
    ?.flatMap((candidate) => candidate.content?.parts ?? [])
    .find((part) => part.inlineData?.data);

  if (!imagePart?.inlineData?.data) {
    throw new GeminiError('Gemini did not return an image. Try again or switch models later.', 'no-image');
  }

  const mimeType = imagePart.inlineData.mimeType || 'image/png';
  return `data:${mimeType};base64,${imagePart.inlineData.data}`;
}

export function parsePlannerResponse(text: string): PlannerResponse {
  try {
    const cleaned = text.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '');
    const parsed = JSON.parse(cleaned) as Partial<PlannerResponse>;
    return {
      shouldAskQuestion: Boolean(parsed.shouldAskQuestion && parsed.question),
      question: parsed.question ? String(parsed.question).slice(0, 120) : null,
      inferredMedium: String(parsed.inferredMedium ?? 'unknown'),
      inferredIntent: String(parsed.inferredIntent ?? 'continue naturally'),
      imagePrompt: String(parsed.imagePrompt ?? ''),
    };
  } catch {
    throw new GeminiError('Gemini planner returned invalid JSON.', 'bad-response');
  }
}

function assertApiKey(apiKey: string) {
  if (!apiKey.trim()) {
    throw new GeminiError('Add a Gemini API key in Settings first.', 'missing-api-key');
  }
}

async function generateContent({
  apiKey,
  model,
  body,
  signal,
}: {
  apiKey: string;
  model: string;
  body: unknown;
  signal?: AbortSignal;
}): Promise<GeminiResponse> {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal,
      },
    );

    const payload = (await response.json().catch(() => ({}))) as GeminiResponse;

    if (!response.ok) {
      throw classifyHttpError(response.status, payload);
    }

    if (payload.promptFeedback?.blockReason) {
      throw new GeminiError('Gemini blocked the request for safety reasons.', 'safety-block');
    }

    if (payload.candidates?.some((candidate) => candidate.finishReason === 'SAFETY')) {
      throw new GeminiError('Gemini blocked the result for safety reasons.', 'safety-block');
    }

    return payload;
  } catch (error) {
    if (error instanceof GeminiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new GeminiError('Request cancelled.', 'cancelled');
    }
    throw new GeminiError('Network error while contacting Gemini.', 'network');
  }
}

function classifyHttpError(status: number, payload: GeminiResponse): GeminiError {
  if (status === 400 || status === 401 || status === 403) {
    return new GeminiError('Gemini rejected the API key or request. Check Settings and model access.', 'invalid-api-key');
  }
  if (status === 429) {
    return new GeminiError('Gemini rate limit reached. Wait a moment and try again.', 'rate-limit');
  }
  if (payload.promptFeedback?.blockReason) {
    return new GeminiError('Gemini blocked the request for safety reasons.', 'safety-block');
  }
  return new GeminiError('Gemini request failed. Try again shortly.', 'network');
}

function collectText(response: GeminiResponse): string {
  const text = response.candidates
    ?.flatMap((candidate) => candidate.content?.parts ?? [])
    .map((part) => part.text ?? '')
    .join('\n')
    .trim();

  if (!text) {
    throw new GeminiError('Gemini planner returned no text.', 'bad-response');
  }

  return text;
}
