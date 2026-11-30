import { GoogleGenAI, ThinkingLevel, type Content } from '@google/genai';
import type { Phone } from '../types/phone.ts';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export type ChatSpeedMode = 'balanced' | 'fast';

export interface ChatTurn {
  role: 'user' | 'model';
  content: string;
}

function buildSystemInstruction(catalog: Phone[]): string {
  const catalogSummary = catalog
    .map(
      (p) =>
        `- ${p.brand} ${p.name} (${p.category}, ${p.condition}, $${p.basePrice}, ${p.stock} in stock): Display=${p.displaySpec}; Chip=${p.processorSpec}; Camera=${p.cameraSpec}; Battery=${p.batterySpec}; Durability=${p.durabilitySpec}; Network=${p.networkSpec}; Storage=${p.storageOptions.map((s) => `${s.label}${s.delta > 0 ? ` (+$${s.delta})` : ''}`).join(', ')}`
    )
    .join('\n');

  return [
    'You are the Meridian Mobile Hardware Specialist — a concise, authoritative advisor for a direct-to-consumer phone store carrying iPhones, titanium flagships, foldables, rugged field devices, gaming rigs, compact phones, and 4G classics.',
    'Role & Boundaries:',
    '1. Recommend phones accurately from the live catalog below, referencing exact prices, storage tiers, stock counts, and specs.',
    '2. Help shoppers compare iPhones (including Quick Start Dual eSIM, MagSafe, Apple Pay) against Android flagships, foldables, rugged, gaming, or compact alternatives.',
    '3. Keep responses crisp, structured, and helpful (typically 2-5 short sentences or a tight comparison list). Never invent models or prices not present in the catalog.',
    '4. Mention checkout options accurately when asked: Apple Pay, Credit/Debit Card, Bank Transfer, and Cash on Delivery (complimentary insured courier shipping on orders $500+).',
    '',
    'Live Store Inventory:',
    catalogSummary,
  ].join('\n');
}

export class GeminiServiceError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
  }
}

function parseGeminiErrorDetails(error: unknown): {
  statusCode: number;
  apiStatus?: string;
  rawMessage: string;
} {
  const rawMessage = error instanceof Error ? error.message : String(error ?? 'Unknown error');
  let statusCode = 500;
  let apiStatus: string | undefined;

  if (typeof error === 'object' && error !== null) {
    const record = error as Record<string, unknown>;
    if (typeof record.status === 'number') {
      statusCode = record.status;
    } else if (typeof record.code === 'number') {
      statusCode = record.code;
    }
  }

  try {
    const jsonMatch = rawMessage.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]) as {
        error?: { code?: number; status?: string; message?: string };
      };
      if (parsed.error?.code) statusCode = parsed.error.code;
      if (parsed.error?.status) apiStatus = parsed.error.status;
    }
  } catch {
    // Ignore non-JSON error messages
  }

  if (statusCode === 500 && /503|UNAVAILABLE|high demand/i.test(rawMessage)) {
    statusCode = 503;
    apiStatus = apiStatus || 'UNAVAILABLE';
  } else if (statusCode === 500 && /429|RESOURCE_EXHAUSTED/i.test(rawMessage)) {
    statusCode = 429;
    apiStatus = apiStatus || 'RESOURCE_EXHAUSTED';
  } else if (statusCode === 500 && /403|PERMISSION_DENIED/i.test(rawMessage)) {
    statusCode = 403;
    apiStatus = apiStatus || 'PERMISSION_DENIED';
  } else if (statusCode === 500 && /400|API_KEY_INVALID/i.test(rawMessage)) {
    statusCode = 400;
    apiStatus = apiStatus || 'API_KEY_INVALID';
  } else if (statusCode === 500 && /404|NOT_FOUND/i.test(rawMessage)) {
    statusCode = 404;
    apiStatus = apiStatus || 'NOT_FOUND';
  }

  return { statusCode, apiStatus, rawMessage };
}

function isRetryableGeminiError(error: unknown): boolean {
  const { statusCode, apiStatus, rawMessage } = parseGeminiErrorDetails(error);
  return (
    statusCode === 503 ||
    statusCode === 429 ||
    statusCode === 502 ||
    statusCode === 504 ||
    apiStatus === 'UNAVAILABLE' ||
    /ECONNRESET|ETIMEDOUT|fetch failed|high demand/i.test(rawMessage)
  );
}

function toFriendlyGeminiError(error: unknown): GeminiServiceError {
  if (error instanceof GeminiServiceError) return error;
  const { statusCode, apiStatus } = parseGeminiErrorDetails(error);

  if (statusCode === 503 || apiStatus === 'UNAVAILABLE') {
    return new GeminiServiceError(
      503,
      'The Phone Advisor model is temporarily experiencing high demand. Please try again in a few seconds.'
    );
  }
  if (statusCode === 429 || apiStatus === 'RESOURCE_EXHAUSTED') {
    return new GeminiServiceError(
      429,
      'AI request quota has been reached temporarily. Please wait a moment or check your billing-enabled API key in Settings > Secrets.'
    );
  }
  if (statusCode === 403 || statusCode === 400 || apiStatus === 'PERMISSION_DENIED' || apiStatus === 'API_KEY_INVALID') {
    return new GeminiServiceError(
      statusCode,
      'Unable to authenticate with Gemini. Please verify your API key in Settings > Secrets.'
    );
  }
  if (statusCode === 404 || apiStatus === 'NOT_FOUND') {
    return new GeminiServiceError(
      502,
      'The selected advisor model is currently unavailable. Please try again.'
    );
  }
  return new GeminiServiceError(
    500,
    'The Phone Hardware Advisor could not complete that request. Please try again.'
  );
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function sendWithRetry(params: {
  model: string;
  message: string;
  history: Content[];
  systemInstruction: string;
  useThinking: boolean;
  maxAttempts?: number;
}): Promise<string> {
  const maxAttempts = params.maxAttempts ?? 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const chat = ai.chats.create({
        model: params.model,
        history: params.history,
        config: {
          systemInstruction: params.systemInstruction,
          ...(params.useThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });

      const response = await chat.sendMessage({
        message: params.message,
      });

      const text = response.text?.trim();
      if (!text) {
        throw new GeminiServiceError(502, 'The assistant returned an empty response. Please try again.');
      }
      return text;
    } catch (error) {
      lastError = error;
      if (!isRetryableGeminiError(error) || attempt >= maxAttempts) {
        throw error;
      }
      const jitter = Math.floor(Math.random() * 250);
      await sleep(600 * Math.pow(2, attempt - 1) + jitter);
    }
  }

  throw lastError;
}

export async function generatePhoneAdvisorReply(params: {
  message: string;
  history: ChatTurn[];
  catalog: Phone[];
  mode?: ChatSpeedMode;
}): Promise<{ reply: string; modelUsed: string }> {
  if (!process.env.GEMINI_API_KEY) {
    throw new GeminiServiceError(503, 'GEMINI_API_KEY is not configured in Settings > Secrets.');
  }

  const isFast = params.mode === 'fast';
  const primaryModel = isFast ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';
  const systemInstruction = buildSystemInstruction(params.catalog);

  const geminiHistory: Content[] = params.history.slice(-20).map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.content }],
  }));

  try {
    const reply = await sendWithRetry({
      model: primaryModel,
      message: params.message,
      history: geminiHistory,
      systemInstruction,
      useThinking: !isFast,
      maxAttempts: isFast ? 3 : 2,
    });

    return {
      reply,
      modelUsed: primaryModel,
    };
  } catch (primaryError) {
    const details = parseGeminiErrorDetails(primaryError);
    if (!isFast && (details.statusCode === 503 || details.apiStatus === 'UNAVAILABLE')) {
      try {
        const fallbackModel = 'gemini-3.1-flash-lite';
        const reply = await sendWithRetry({
          model: fallbackModel,
          message: params.message,
          history: geminiHistory,
          systemInstruction,
          useThinking: false,
          maxAttempts: 2,
        });
        return {
          reply,
          modelUsed: fallbackModel,
        };
      } catch (fallbackError) {
        throw toFriendlyGeminiError(fallbackError);
      }
    }

    throw toFriendlyGeminiError(primaryError);
  }
}
