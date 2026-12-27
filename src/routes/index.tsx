import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { HeroReplay } from "@/components/hero/HeroReplay";
import {
  BoardIllustration,
  ExplainerIllustration,
  LabIllustration,
} from "@/components/home/HomeSections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Half-Space — Beyond the Beautiful Game" },
      {
        name: "description",
        content:
          "A football tactics analyser. Build a board, replay the built-in example, and explain the traps.",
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

interface SectionCardProps {
  n: string;
  title: string;
  text: string;
  illustration: React.ReactNode;
  to: string;
  cta: string;
}

function SectionCard({ n, title, text, illustration, to, cta }: SectionCardProps) {
  return (
    <Link
      to={to}
      className="group flex flex-col overflow-hidden rounded-panels border border-border bg-surface transition-colors hover:border-accent/50"
    >
      <div className="aspect-[4/3] w-full border-b border-border bg-background">{illustration}</div>
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow mb-2">{n}</p>
        <h2 className="font-display text-3xl font-bold uppercase leading-none">{title}</h2>
        <p className="mt-3 flex-1 text-sm text-muted-foreground">{text}</p>
        <span className="mt-4 inline-flex items-center gap-1 font-medium text-accent">
          {cta}{" "}
          <ArrowUpRight className="transition-transform group-hover:translate-x-0.5" size={16} />
        </span>
      </div>
    </Link>
  );
}

function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="focus:outline-none">
      <section className="hero relative flex min-h-[92svh] items-center overflow-hidden">
        <div className="hero-glow" aria-hidden />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-5 py-32 md:grid-cols-[1fr_1fr]">
          <div className="hero-copy">
            <p className="eyebrow mb-4">
              <span className="hero-tag-bar" aria-hidden />
              Illustrative example · 2v2
            </p>
            <h1 className="hero-title">
              Beyond the <span className="text-accent">beautiful</span> game
            </h1>
            <p className="hero-sub">
              A tactics analyser. Build a board, replay the built-in example, and explain the traps,
              turnovers and counters.
            </p>
            <div className="hero-actions">
              <Link to="/board" className="btn btn-primary">
                Open the Board
              </Link>
              <Link to="/tactical-lab" className="btn btn-outline">
                Try Tactical Lab
              </Link>
            </div>
          </div>
          <div className="hero-visual">
            <HeroReplay />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20" aria-labelledby="features">
        <h2 id="features" className="font-display text-3xl font-bold uppercase sm:text-4xl">
          Three things you can do
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <SectionCard
            n="01"
            title="Board"
            text="Replay the example or enter edit mode to drag players and add keyframes."
            illustration={<BoardIllustration className="h-full w-full" />}
            to="/board"
            cta="Open the Board"
          />
          <SectionCard
            n="02"
            title="Explainer captions"
            text="Each step carries a caption, a tag and the links that explain the play."
            illustration={<ExplainerIllustration className="h-full w-full" />}
            to="/board"
            cta="See the example"
          />
          <SectionCard
            n="03"
            title="Tactical Lab"
            text="Pick a formation and drag markers into position on a live pitch."
            illustration={<LabIllustration className="h-full w-full" />}
            to="/tactical-lab"
            cta="Open Tactical Lab"
          />
        </div>
      </section>
    </main>
  );
}
