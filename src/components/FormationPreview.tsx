import { Pitch } from "@/components/Pitch";
import { Link } from "@tanstack/react-router";
import { formations } from "@/lib/football-data";

const formationMarkers = formations["4-3-3"].map((s) => ({ ...s }));

export function FormationPreview({ className }: { className?: string }) {
  return (
    <section className={`panel rounded-panels p-6 md:p-8 shadow-card fade-up ${className ?? ""}`}>
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
        <div className="flex-shrink-0 mx-auto lg:mx-0 aspect-[74/111] w-full max-w-md lg:max-w-lg">
          <Pitch markers={formationMarkers} formation="4-3-3" showZones={false} />
        </div>
        <div className="flex-1">
          <p className="eyebrow mb-3">Featured tactical insight</p>
          <h2 className="text-3xl font-bold uppercase leading-[1.1] mb-4 sm:text-4xl">4-3-3</h2>
          <p className="mb-6 text-muted-foreground leading-relaxed">
            Four defenders, three midfielders, three forwards. The wide forwards stretch the
            opposition's back line while the central striker pins it, and the midfield trio balances
            defensive cover with attacking support.
          </p>
          <Link
            to="/tactical-lab"
            className="inline-flex items-center gap-2 rounded-controls border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            Open in Tactical Lab <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
