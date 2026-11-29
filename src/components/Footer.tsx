import { Link } from "@tanstack/react-router";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/tactical-lab", label: "Tactical Lab" },
  { to: "/dream-xi", label: "Dream XI" },
  { to: "/universe", label: "Football Universe" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface mt-20 pt-12 pb-8">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <nav aria-label="Main">
            <p className="font-mono text-[0.65rem] uppercase tracking-widest text-muted mb-4">
              Navigation
            </p>
            <ul className="space-y-2">
              {navLinks.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="link text-sm text-muted-foreground hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="External">
            <p className="font-mono text-[0.65rem] uppercase tracking-widest text-muted mb-4">
              External
            </p>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://github.com/ayushsharma-pixel/half-space"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link text-sm text-muted-foreground hover:text-foreground"
                >
                  GitHub repo
                </a>
              </li>
              <li>
                <a
                  href="/LICENSE"
                  className="link text-sm text-muted-foreground hover:text-foreground"
                >
                  MIT licence
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="pt-8 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            Player and club data shown in Tactical Lab, Dream XI and Football Universe is sample,
            fictional data — not real clubs, players or statistics.
          </p>
          <p>
            Built with{" "}
            <a href="https://tanstack.com/start" className="text-foreground hover:underline">
              TanStack Start
            </a>
            ,
            <a href="https://react.dev" className="text-foreground hover:underline">
              React
            </a>
            ,
            <a href="https://tailwindcss.com" className="text-foreground hover:underline">
              Tailwind CSS
            </a>
            and{" "}
            <a href="https://bun.sh" className="text-foreground hover:underline">
              Bun
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
