export function Insights() {
  const facts = [
    {
      label: "Half-space",
      fact:
        "A real football term: the vertical channels between the wide area and the centre of the pitch.",
      source: "Defined by Half-Space (see README)",
    },
    {
      label: "Pitch dimensions",
      fact: "The analysis pitch is drawn to real proportions: 68 metres wide × 105 metres long.",
      source: "src/components/Pitch.tsx",
    },
    {
      label: "Tech stack",
      fact: "Built with TanStack Start, React 19, Tailwind CSS v4 and Bun.",
      source: "package.json",
    },
    {
      label: "Licence",
      fact: "MIT licence — Copyright 2026 Ayush Sharma.",
      source: "LICENSE",
    },
    {
      label: "Data",
      fact: "All club and player data is sample, fictional data — not real teams or statistics.",
      source: "src/lib/football-data.ts",
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="text-center mb-12">
        <p className="eyebrow mb-3">Insights</p>
        <h2 className="text-4xl font-bold uppercase leading-none sm:text-5xl">
          What&rsquo;s real
        </h2>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {facts.map((f) => (
          <div
            key={f.label}
            className="panel rounded-panels p-6 fade-up"
          >
            <p className="font-mono text-[0.65rem] uppercase tracking-widest text-gold mb-3">
              {f.label}
            </p>
            <p className="text-lg leading-relaxed mb-3">{f.fact}</p>
            <p className="text-xs font-mono text-muted-foreground">{f.source}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
