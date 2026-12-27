import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { FormationPreview } from "@/components/FormationPreview";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Goals } from "@/components/pitch/Goals";
import { Backdrop } from "@/components/Backdrop";
import { GOAL_VIEWBOX_MARGIN } from "@/lib/pitch/goals";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Half-Space — Beyond the Beautiful Game" },
      {
        name: "description",
        content: "A football tactics editor and analyser.",
      },
      { property: "og:title", content: "Half-Space — Beyond the Beautiful Game" },
      {
        property: "og:description",
        content: "Tactical Lab in one football app.",
      },
    ],
  }),
  component: Home,
});

const sections = [
  {
    to: "/tactical-lab",
    n: "01",
    title: "Tactical Lab",
    text: "Switch formations and drag players across a live analysis pitch.",
  },
] as const;

function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="focus:outline-none">
      <section className="relative min-h-[100svh] items-end overflow-hidden">
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-20 pt-40">
          <p className="eyebrow mb-3">Est. 2026 · Football, reimagined</p>
          <h1 className="mt-4 text-[18vw] font-extrabold uppercase leading-[0.82] sm:text-[9rem]">
            Half-Space
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted">
            Beyond the Beautiful Game. A studio for tactics and the stories behind them.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/tactical-lab" className="btn btn-primary">
              Open the Board
            </Link>
          </div>
          <div className="mt-12 h-48 w-full border border-border rounded bg-surface">
            <svg
              viewBox={`-${GOAL_VIEWBOX_MARGIN} -${GOAL_VIEWBOX_MARGIN} ${
                40 + 2 * GOAL_VIEWBOX_MARGIN
              } ${30 + 2 * GOAL_VIEWBOX_MARGIN}`}
              className="h-full w-full"
              role="group"
              aria-label="Mini pitch with goals at each end"
            >
              <Backdrop length={40} width={30} orient="horizontal" margin={GOAL_VIEWBOX_MARGIN} />
              <rect width={40} height={30} fill="var(--pitch)" />
              <Goals length={40} width={30} orient="horizontal" />
            </svg>
          </div>
          <FormationPreview className="mt-20" />
        </div>
      </section>

      <ScrollReveal className="mx-auto grid max-w-6xl gap-4 px-5 py-20 md:grid-cols-3">
        {sections.map((s, i) => (
          <Link
            key={s.to}
            to={s.to}
            className="group relative overflow-hidden rounded-panels p-7 border border-border transition-colors hover:border-accent/50"
            style={{ animationDelay: `${0.1 * i}s` }}
          >
            <div className="flex items-start justify-between">
              <span className="font-mono text-sm text-muted">{s.n}</span>
              <ArrowUpRight className="text-muted-foreground transition-colors group-hover:text-accent" />
            </div>
            <h2 className="mt-16 text-4xl font-bold uppercase">{s.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
          </Link>
        ))}
      </ScrollReveal>
    </main>
  );
}
