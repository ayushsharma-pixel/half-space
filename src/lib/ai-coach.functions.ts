import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import z from "zod";
import { formations, formationNames } from "./formations";
import { AI_COACH_LIMITS } from "./ai-coach.constants";

type CloudflareEnv = Record<string, string | undefined>;

function readConfig(): { apiKey?: string; modelName?: string } {
  const platform = env as CloudflareEnv;
  return {
    apiKey: platform.OPENAI_API_KEY ?? process.env["OPENAI_API_KEY"],
    modelName: platform.AI_COACH_MODEL ?? process.env["AI_COACH_MODEL"],
  };
}

const inputSchema = z.object({
  strengths: z
    .string()
    .trim()
    .min(AI_COACH_LIMITS.STRENGTHS_MIN, "Tell us a bit more about your team.")
    .max(AI_COACH_LIMITS.STRENGTHS_MAX),
  goals: z
    .string()
    .trim()
    .min(AI_COACH_LIMITS.GOALS_MIN, "Describe your tactical goals.")
    .max(AI_COACH_LIMITS.GOALS_MAX),
});

const resultSchema = z.object({
  formation: z.enum(["4-3-3", "4-2-3-1", "3-5-2"]),
  headline: z.string(),
  reasoning: z.string(),
  positions: z.array(
    z.object({ id: z.string(), x: z.number(), y: z.number(), instruction: z.string() }),
  ),
});

export type CoachAdvice = z.infer<typeof resultSchema>;
export type CoachResponse =
  { ok: true; advice: CoachAdvice } | { ok: false; error: string; retry?: boolean };

export function validateFormationSlots(advice: CoachAdvice): { valid: boolean; error?: string } {
  const expectedSlots = new Set(formations[advice.formation].map((s) => s.id));
  const receivedIds = advice.positions.map((p) => p.id);
  const receivedSet = new Set(receivedIds);

  // Check for duplicates
  if (receivedIds.length !== receivedSet.size) {
    return { valid: false, error: "AI response contains duplicate slot IDs. Please try again." };
  }

  // Check for missing slots
  const missing = [...expectedSlots].filter((id) => !receivedSet.has(id));
  if (missing.length > 0) {
    return {
      valid: false,
      error: `AI response missing required slots: ${missing.join(", ")}. Please try again.`,
    };
  }

  // Check for extra slots
  const extra = [...receivedSet].filter((id) => !expectedSlots.has(id));
  if (extra.length > 0) {
    return {
      valid: false,
      error: `AI response contains unexpected slots: ${extra.join(", ")}. Please try again.`,
    };
  }

  return { valid: true };
}

// --- Per-IP rate limiter (in-memory, resets every minute) ---
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10; // 10 requests per minute per IP

function getClientIp(event?: {
  node?: { req?: { headers?: Record<string, string>; socket?: { remoteAddress?: string } } };
}): string | null {
  if (!event?.node?.req) return null;
  const headers = event.node.req.headers ?? {};
  const forwarded = headers["x-forwarded-for"];
  if (forwarded) return forwarded.split(",")[0].trim();
  return event.node.req.socket?.remoteAddress ?? null;
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, retryAfter: Math.max(0, entry.resetTime - now) };
  }
  entry.count++;
  return { allowed: true };
}

export const checkCoachConfiguration = createServerFn({ method: "GET" }).handler(async () => {
  const { apiKey, modelName } = readConfig();
  return { ok: true, configured: Boolean(apiKey && modelName) };
});

export const getCoachAdvice = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => inputSchema.parse(input))
  .handler(
    async ({
      data,
      event,
    }: {
      data: z.infer<typeof inputSchema>;
      event?: {
        node?: { req?: { headers?: Record<string, string>; socket?: { remoteAddress?: string } } };
      };
    }): Promise<CoachResponse> => {
      const ip = getClientIp(event);
      if (ip) {
        const limit = checkRateLimit(ip);
        if (!limit.allowed) {
          return {
            ok: false,
            error: `Rate limit exceeded. Try again in ${Math.ceil((limit.retryAfter ?? 0) / 1000)} second(s).`,
          };
        }
      }

      const { apiKey, modelName } = readConfig();
      if (!apiKey || !modelName) {
        return {
          ok: false,
          error:
            "The AI coach is not configured. Set OPENAI_API_KEY and AI_COACH_MODEL on the server to enable it.",
        };
      }

      const { createOpenAI } = await import("@ai-sdk/openai");
      const { streamText, Output } = await import("ai");

      const provider = createOpenAI({
        apiKey,
        ...(process.env["OPENAI_BASE_URL"] ? { baseURL: process.env["OPENAI_BASE_URL"] } : {}),
      });

      const slotGuide = formationNames
        .map(
          (f) =>
            `${f}: ${formations[f].map((s) => `${s.id}(${s.label}, x${s.x}, y${s.y})`).join(", ")}`,
        )
        .join("\n");

      const instructions = `You are an elite football tactician. Recommend ONE formation from: ${formationNames.join(", ")}.
Then give positioning for EVERY slot of that formation using exactly these slot ids. Coordinates: x = % of pitch width (0 left, 100 right), y = % of pitch length (0 own goal, 100 opponent goal). Keep x,y between 3 and 97. Adjust the defaults to suit the team's strengths and goals (e.g. high press = push lines up, wingbacks wide, etc.).
Default slots:
${slotGuide}
headline: a punchy 3-8 word summary. reasoning: 2-4 sentences. instruction: max 12 words per player.`;

      try {
        const result = streamText({
          model: provider.chat(modelName),
          instructions,
          prompt: `Team strengths:\n${data.strengths}\n\nTactical goals:\n${data.goals}`,
          output: Output.object({ schema: resultSchema }),
        });
        const advice = await result.output;

        // Validate that every formation slot is present exactly once
        const slotValidation = validateFormationSlots(advice);
        if (!slotValidation.valid) {
          return { ok: false, error: slotValidation.error!, retry: true };
        }

        advice.positions = advice.positions.map((p) => ({
          ...p,
          x: Math.min(97, Math.max(3, p.x)),
          y: Math.min(97, Math.max(3, p.y)),
        }));
        return { ok: true, advice };
      } catch (err) {
        console.error("AI coach error", err);
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 401) return { ok: false, error: "The AI provider rejected the API key." };
        if (status === 429)
          return { ok: false, error: "Too many requests right now, try again in a minute." };
        return { ok: false, error: "The AI coach could not build a plan. Please try again." };
      }
    },
  );
