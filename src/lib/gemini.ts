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

export async function generatePhoneAdvisorReply(params: {
  message: string;
  history: ChatTurn[];
  catalog: Phone[];
  mode?: ChatSpeedMode;
}): Promise<{ reply: string; modelUsed: string }> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }

  const isFast = params.mode === 'fast';
  const model = isFast ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';

  const geminiHistory: Content[] = params.history.slice(-20).map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.content }],
  }));

  const chat = ai.chats.create({
    model,
    history: geminiHistory,
    config: {
      systemInstruction: buildSystemInstruction(params.catalog),
      ...(isFast
        ? {}
        : { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }),
    },
  });

  const response = await chat.sendMessage({
    message: params.message,
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('The assistant did not return a response. Please try again.');
  }

  return {
    reply: text,
    modelUsed: model,
  };
}
