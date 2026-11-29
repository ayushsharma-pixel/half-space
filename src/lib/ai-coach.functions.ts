import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { formations, formationNames } from "./football-data";

const inputSchema = z.object({
  strengths: z.string().trim().min(10, "Tell us a bit more about your team.").max(1500),
  goals: z.string().trim().min(5, "Describe your tactical goals.").max(1500),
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
export type CoachResponse = { ok: true; advice: CoachAdvice } | { ok: false; error: string };

export const checkCoachConfiguration = createServerFn({ method: "GET" })
  .handler(async () => {
    const apiKey = process.env["OPENAI_API_KEY"];
    const modelName = process.env["AI_COACH_MODEL"];
    return { configured: Boolean(apiKey && modelName) };
  });

export const getCoachAdvice = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => inputSchema.parse(input))
  .handler(async ({ data }): Promise<CoachResponse> => {
    const apiKey = process.env["OPENAI_API_KEY"];
    const modelName = process.env["AI_COACH_MODEL"];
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
      const valid = new Set(formations[advice.formation].map((s) => s.id));
      advice.positions = advice.positions
        .filter((p) => valid.has(p.id))
        .map((p) => ({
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
  });
