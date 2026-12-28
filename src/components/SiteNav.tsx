import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { to: "/", label: "Home" },
  { to: "/board", label: "Board" },
  { to: "/tactical-lab", label: "Tactical Lab" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && menuRef.current) {
        const focusable = menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    setTimeout(() => {
      const focusable = menuRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable && focusable.length > 0) {
        focusable[0]?.focus();
      }
    }, 0);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const closeMenu = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-background border-b border-border">
      {open && (
        <button
          aria-label="Close menu"
          tabIndex={-1}
          className="fixed inset-0 -z-10 cursor-default bg-background/80 md:hidden"
          onClick={closeMenu}
        />
      )}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-4 lg:px-6">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span
            className="grid h-8 w-8 place-items-center rounded-full border border-border"
            aria-hidden
          >
            <span className="h-3 w-3 rounded-full bg-accent" />
          </span>
          <span className="font-display text-xl font-bold tracking-wider">HALF-SPACE</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              className="rounded-controls px-4 py-2 text-sm font-medium small-caps transition-colors border-b-2 border-transparent hover:text-accent focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 data-[status=active]:border-b-2 data-[status=active]:border-accent data-[status=active]:text-accent pb-2"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <button
          ref={triggerRef}
          type="button"
          className="-m-1 grid h-11 w-11 place-items-center rounded-full text-text focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <nav
          ref={menuRef}
          id="mobile-nav"
          className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 p-6 bg-surface md:hidden"
          aria-label="Mobile"
        >
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              onClick={closeMenu}
              className="font-display text-4xl font-bold uppercase text-text transition-colors hover:text-accent data-[status=active]:text-accent"
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-auto text-center">
            <p className="text-xs uppercase tracking-widest text-muted">
              Unofficial fan project. Not affiliated with any club, league or competition.
            </p>
          </div>
        </nav>
      )}
    </header>
  );
}

export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="fade-in mb-10 max-w-3xl">
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h1 className="text-5xl font-bold uppercase leading-[0.9] sm:text-7xl">{title}</h1>
      {children && <p className="mt-4 text-muted">{children}</p>}
    </div>
  );
}

export function SampleBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-controls border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest text-accent">
      Sample data · fictional · not live
    </span>
  );
}
