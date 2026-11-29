import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import hero from "@/assets/REMOVED";
import { Pitch } from "@/components/Pitch";
import { formations } from "@/lib/football-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Half-Space — Beyond the Beautiful Game" },
      {
        name: "description",
        content:
          "Design tactics, assemble your Dream XI and explore a football universe in a cinematic, premium experience.",
      },
      { property: "og:title", content: "Half-Space — Beyond the Beautiful Game" },
      {
        property: "og:description",
        content: "Tactical Lab, Dream XI and Football Universe in one cinematic football app.",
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
  {
    to: "/dream-xi",
    n: "02",
    title: "Dream XI",
    text: "Fill every position and build your ultimate starting eleven.",
  },
  {
    to: "/universe",
    n: "03",
    title: "Football Universe",
    text: "Explore clubs, players and season statistics.",
  },
] as const;

function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="focus:outline-none">
      <section className="relative flex min-h-[100svh] items-end overflow-hidden">
        <img
          src={hero}
          alt="Floodlit football stadium at night"
          width={1920}
          height={1088}
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="floodlight pointer-events-none absolute -top-1/4 left-1/4 h-[80vh] w-1/2" />
        <div className="bg-fade absolute inset-0" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-20 pt-40">
          <p className="eyebrow fade-up">Est. 2026 · Football, reimagined</p>
          <h1
            className="fade-up mt-4 text-[18vw] font-extrabold uppercase leading-[0.82] sm:text-[9rem]"
            style={{ animationDelay: "0.1s" }}
          >
            Project
            <br />
            <span className="text-gold-gradient">Pitch</span>
          </h1>
          <p
            className="fade-up mt-6 max-w-md text-lg text-muted-foreground"
            style={{ animationDelay: "0.25s" }}
          >
            Beyond the Beautiful Game. A studio for tactics, squads and the stories behind them.
          </p>
          <div className="fade-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: "0.4s" }}>
            <Link
              to="/tactical-lab"
              className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-105"
            >
              Enter the Tactical Lab
            </Link>
            <Link
              to="/dream-xi"
              className="glass rounded-full px-6 py-3 font-semibold transition-colors hover:border-gold/60"
            >
              Build your XI
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 py-20 md:grid-cols-3">
        {sections.map((s, i) => (
          <Link
            key={s.to}
            to={s.to}
            className="group glass fade-up relative overflow-hidden rounded-2xl p-7 shadow-card transition-all duration-500 hover:-translate-y-1 hover:border-primary/50"
            style={{ animationDelay: `${0.1 * i}s` }}
          >
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
            <div className="flex items-start justify-between">
              <span className="font-mono text-sm text-gold">{s.n}</span>
              <ArrowUpRight className="text-muted-foreground transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" />
            </div>
            <h2 className="mt-16 text-4xl font-bold uppercase">{s.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
          </Link>
        ))}
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-24 md:grid-cols-2">
        <div>
          <p className="eyebrow">The signature</p>
          <h2 className="mt-3 text-5xl font-bold uppercase leading-none sm:text-6xl">
            Every match starts on the board.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Our analysis pitch is drawn to real proportions. Pick a shape, move your players, and
            see the system come alive.
          </p>
          <Link
            to="/tactical-lab"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-primary hover:underline"
          >
            Open the board <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="mx-auto aspect-[74/111] w-full max-w-sm rounded-2xl shadow-glow">
          <Pitch markers={formations["4-3-3"]} />
        </div>
      </section>
    </main>
  );
}
