import Anthropic from '@anthropic-ai/sdk';
import { AI_MODEL, AI_MAX_TOKENS_CHAT, AI_MAX_TOKENS_REPORT, AI_TIMEOUT_MS, AI_MAX_RETRIES, AI_RETRY_BASE_MS } from '@/lib/constants';

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (client) return client;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('Missing environment variable: ANTHROPIC_API_KEY');
  }

  client = new Anthropic({ apiKey });
  return client;
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIPersonaResponse {
  personaId: string;
  name: string;
  content: string;
}

export interface AIResponse {
  responses: AIPersonaResponse[];
  stageTransition: {
    toStage: number;
    reason: 'natural' | 'time_based';
    transitionMessage: string;
  } | null;
  simulationEnd: boolean;
  autoPromptNeeded: boolean;
}

/**
 * Call Claude API with retry logic to generate AI persona responses.
 */
export async function generateAIResponse(
  systemPrompt: string,
  conversationHistory: ConversationMessage[],
): Promise<AIResponse> {
  const anthropic = getClient();
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= AI_MAX_RETRIES; attempt++) {
    try {
      const response = await Promise.race([
        anthropic.messages.create({
          model: AI_MODEL,
          max_tokens: AI_MAX_TOKENS_CHAT,
          system: systemPrompt,
          messages: conversationHistory,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Claude API timeout')), AI_TIMEOUT_MS),
        ),
      ]);

      const content = response.content[0];
      if (content.type !== 'text') {
        throw new Error('Unexpected Claude response format: expected text block');
      }

      // Extract JSON from the response - handle markdown code blocks
      let jsonText = content.text.trim();
      const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        jsonText = jsonMatch[1].trim();
      }

      const parsed = JSON.parse(jsonText) as AIResponse;

      // Validate basic structure
      if (!Array.isArray(parsed.responses)) {
        throw new Error('Invalid AI response: responses must be an array');
      }

      return parsed;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.error(`[claude] Attempt ${attempt + 1} failed:`, lastError.message);

      if (attempt < AI_MAX_RETRIES) {
        const delay = AI_RETRY_BASE_MS * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError ?? new Error('Claude API call failed after retries');
}

/**
 * Call Claude API for report generation.
 */
export async function generateReport(
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  const anthropic = getClient();
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= AI_MAX_RETRIES; attempt++) {
    try {
      const response = await Promise.race([
        anthropic.messages.create({
          model: AI_MODEL,
          max_tokens: AI_MAX_TOKENS_REPORT,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }],
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Claude API timeout')), 60_000), // longer timeout for reports
        ),
      ]);

      const content = response.content[0];
      if (content.type !== 'text') {
        throw new Error('Unexpected Claude response format');
      }

      return content.text;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.error(`[claude/report] Attempt ${attempt + 1} failed:`, lastError.message);

      if (attempt < AI_MAX_RETRIES) {
        const delay = AI_RETRY_BASE_MS * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError ?? new Error('Claude API report generation failed after retries');
}
