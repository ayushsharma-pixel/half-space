import { Link } from "@tanstack/react-router";
import { version } from "../../package.json";

const pageLinks = [
  { to: "/", label: "Home" },
  { to: "/board", label: "Board" },
  { to: "/tactical-lab", label: "Tactical Lab" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-accent bg-surface mt-20 pt-10 pb-8">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-10 mb-8 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 lg:gap-12">
          <div>
            <p className="font-display text-2xl font-bold uppercase tracking-tight">Half-Space</p>
            <p className="mt-2 text-sm text-muted">Beyond the Beautiful Game.</p>
            <p className="mt-4 text-xs text-muted">
              Unofficial fan project. Not affiliated with any club, league or competition.
            </p>
          </div>
          <nav aria-label="Pages">
            <p className="eyebrow mb-4">Pages</p>
            <ul className="space-y-2">
              {pageLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="link text-sm text-muted hover:text-text">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Licence and repository">
            <p className="eyebrow mb-4">Licence &amp; repository</p>
            <ul className="space-y-2">
              <li>
                <a href="/LICENSE" className="link text-sm text-muted hover:text-text">
                  MIT licence
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/ayushsharma-pixel/half-space"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link text-sm text-muted hover:text-text"
                >
                  GitHub repo
                </a>
              </li>
              <li>
                <span className="text-sm text-muted">Version {version}</span>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
