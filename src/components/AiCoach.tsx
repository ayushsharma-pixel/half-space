import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Loader2, RotateCcw } from "lucide-react";
import {
  checkCoachConfiguration,
  getCoachAdvice,
  type CoachAdvice,
} from "@/lib/ai-coach.functions";
import { formations } from "@/lib/football-data";
import { AI_COACH_LIMITS } from "@/lib/ai-coach.constants";

export function AiCoach({ onApply }: { onApply: (advice: CoachAdvice) => void }) {
  const ask = useServerFn(getCoachAdvice);
  const checkConfig = useServerFn(checkCoachConfiguration);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [strengths, setStrengths] = useState("");
  const [goals, setGoals] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryable, setRetryable] = useState(false);
  const [advice, setAdvice] = useState<CoachAdvice | null>(null);

  useEffect(() => {
    checkConfig().then((res) => {
      setConfigured(res.ok ? res.configured : false);
    });
  }, [checkConfig]);

  if (configured === false) {
    return (
      <section className="panel mt-10 rounded-panels p-6" aria-labelledby="ai-coach">
        <h2 id="ai-coach" className="font-display text-3xl font-bold uppercase">
          AI Coach
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Not configured — set OPENAI_API_KEY and AI_COACH_MODEL on the server to enable the AI
          coach.
        </p>
      </section>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      strengths.trim().length < AI_COACH_LIMITS.STRENGTHS_MIN ||
      goals.trim().length < AI_COACH_LIMITS.GOALS_MIN
    ) {
      setError(
        `Add more detail (min ${AI_COACH_LIMITS.STRENGTHS_MIN} chars for strengths, ${AI_COACH_LIMITS.GOALS_MIN} for goals).`,
      );
      return;
    }
    setLoading(true);
    setError(null);
    setRetryable(false);
    try {
      const res = await ask({ data: { strengths, goals } });
      if (res.ok) {
        setAdvice(res.advice);
        onApply(res.advice);
      } else {
        setError(res.error);
        setRetryable(res.retry === true);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setRetryable(true);
    } finally {
      setLoading(false);
    }
  };

  const label = (id: string) =>
    advice && formations[advice.formation].find((s) => s.id === id)?.label;

  return (
    <section className="panel mt-10 rounded-panels p-6" aria-labelledby="ai-coach">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles size={18} className="text-gold" />
        <h2 id="ai-coach" className="font-display text-3xl font-bold uppercase">
          AI Coach
        </h2>
      </div>
      <p className="mb-5 max-w-2xl text-sm text-muted-foreground">
        Describe your team and what you want to achieve. The AI coach picks a formation and places
        every player on the pitch above.
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="eyebrow mb-1.5 block">Team strengths</span>
            <textarea
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              rows={4}
              maxLength={AI_COACH_LIMITS.STRENGTHS_MAX}
              placeholder="e.g. Fast wingers, a tall target striker, strong ball-playing centre-backs, weak in central midfield…"
              className="w-full rounded-controls border border-border bg-background/60 p-3 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="block">
            <span className="eyebrow mb-1.5 block">Tactical goals</span>
            <textarea
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              rows={3}
              maxLength={AI_COACH_LIMITS.GOALS_MAX}
              placeholder="e.g. Press high, win the ball back fast, attack down the flanks…"
              className="w-full rounded-controls border border-border bg-background/60 p-3 text-sm outline-none focus:border-primary"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-controls bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Building your plan…
              </>
            ) : (
              <>
                <Sparkles size={16} /> Recommend a formation
              </>
            )}
          </button>
          {error && (
            <div className="flex items-center gap-2">
              <p role="alert" className="text-sm text-destructive flex-1">
                {error}
              </p>
              {retryable && (
                <button
                  type="button"
                  onClick={submit}
                  disabled={loading}
                  className="btn btn-outline text-sm whitespace-nowrap"
                  aria-label="Retry AI coach request"
                >
                  <RotateCcw size={14} className="mr-1" /> Retry
                </button>
              )}
            </div>
          )}
        </form>

        <div aria-live="polite">
          {advice ? (
            <div className="fade-up space-y-3">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-primary px-3 py-1 font-mono text-sm font-bold text-primary-foreground">
                  {advice.formation}
                </span>
                <h3 className="font-display text-2xl font-bold">{advice.headline}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{advice.reasoning}</p>
              <ul className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                {advice.positions.map((p) => (
                  <li key={p.id} className="flex gap-3 text-sm">
                    <span className="w-10 shrink-0 font-mono text-xs font-bold text-gold">
                      {label(p.id)}
                    </span>
                    <span className="text-muted-foreground">{p.instruction}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="grid h-full min-h-40 place-items-center rounded-panels border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Your recommended shape and player instructions will appear here.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
