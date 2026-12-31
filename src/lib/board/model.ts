import { MAX } from "./constants";

export type Team = 0 | 1;

export interface Player {
  id: string;
  t: Team;
  n: number;
}

export interface Step {
  tag: string;
  cap: string;
  sfx: string;
  pos: Record<string, [number, number]>;
  ball: [number, number];
  ring: string | null;
  link: [string, string] | null;
  zone: [number, number, number, number, string] | null;
}

export interface Board {
  pl: Player[];
  steps: Step[];
}

const ease = (f: number): number => f * f * (3 - 2 * f);
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const teamLetter = (t: Team): string => (t ? "B" : "A");

export function seed(): Board {
  const players: Player[] = [];
  for (let k = 0; k < 2; k++) {
    for (let n = 1; n <= 3; n++) {
      players.push({ id: (k === 0 ? "A" : "B") + String(n), t: k === 0 ? 0 : 1, n });
    }
  }

  const mk = (
    tag: string,
    cap: string,
    sfx: string,
    a: [number, number][],
    b: [number, number][],
    ball: [number, number],
    ring: string | null,
    link: [string, string] | null,
    zone: [number, number, number, number, string] | null,
  ): Step => {
    const pos: Record<string, [number, number]> = {};
    a.forEach((p, i) => {
      pos[`A${i + 1}`] = p;
    });
    b.forEach((p, i) => {
      pos[`B${i + 1}`] = p;
    });
    return { tag, cap, sfx, pos, ball, ring, link, zone };
  };

  return {
    pl: players,
    steps: [
      mk(
        "Step 1 — Setup",
        "A builds from the back.",
        "",
        [
          [0.1, 0.5],
          [0.3, 0.28],
          [0.3, 0.72],
        ],
        [
          [0.62, 0.5],
          [0.55, 0.3],
          [0.55, 0.7],
        ],
        [0.3, 0.28],
        null,
        null,
        null,
      ),
      mk(
        "Step 2 — Trigger",
        "B1 presses the ball.",
        "Press!",
        [
          [0.12, 0.5],
          [0.34, 0.3],
          [0.32, 0.72],
        ],
        [
          [0.44, 0.34],
          [0.5, 0.56],
          [0.56, 0.72],
        ],
        [0.34, 0.3],
        "B1",
        ["B1", "B2"],
        null,
      ),
      mk(
        "Step 3 — Cut the lane",
        "B2 closes the pass back.",
        "Cut!",
        [
          [0.16, 0.5],
          [0.32, 0.36],
          [0.4, 0.74],
        ],
        [
          [0.36, 0.4],
          [0.4, 0.56],
          [0.52, 0.72],
        ],
        [0.32, 0.36],
        "B2",
        ["B1", "B2"],
        [0.16, 0.44, 0.2, 0.2, "Space"],
      ),
      mk(
        "Step 4 — Turnover",
        "B wins it in the trap.",
        "Trap!",
        [
          [0.2, 0.5],
          [0.3, 0.4],
          [0.42, 0.74],
        ],
        [
          [0.3, 0.42],
          [0.36, 0.5],
          [0.5, 0.7],
        ],
        [0.34, 0.46],
        "B1",
        ["B1", "B2"],
        null,
      ),
    ],
  };
}

export interface Sample {
  i: number;
  pos: Record<string, [number, number]>;
  ball: [number, number];
  s: Step;
}

export function at(board: Board, t: number): Sample {
  const N = board.steps.length;
  const i = Math.min(Math.floor(t + 1e-6), N - 1);
  const j = Math.min(i + 1, N - 1);
  const f = ease(clamp(t - i, 0, 1));
  const a = board.steps[i];
  const b = board.steps[j];
  const L = (p: [number, number], q: [number, number]): [number, number] => [
    p[0] + (q[0] - p[0]) * f,
    p[1] + (q[1] - p[1]) * f,
  ];
  const pos: Record<string, [number, number]> = {};
  board.pl.forEach((p) => {
    pos[p.id] = L(a.pos[p.id], b.pos[p.id]);
  });
  return { i, pos, ball: L(a.ball, b.ball), s: a };
}

export function addPlayer(board: Board, team: Team): Board {
  const c = board.pl.filter((p) => p.t === team);
  if (c.length >= MAX) return board;
  const n = Math.max(0, ...c.map((p) => p.n)) + 1;
  const id = teamLetter(team) + String(n);
  const y = 0.12 + ((c.length * 0.37) % 1) * 0.76;
  const x = team ? 0.78 : 0.22;
  const pl = [...board.pl, { id, t: team, n }];
  const steps = board.steps.map((s) => ({
    ...s,
    pos: { ...s.pos, [id]: [x, y] as [number, number] },
  }));
  return { pl, steps };
}

export function removePlayer(board: Board, team: Team): Board {
  const c = board.pl.filter((p) => p.t === team);
  if (c.length <= 1) return board;
  const p = c[c.length - 1];
  const pl = board.pl.filter((q) => q !== p);
  const steps = board.steps.map((s) => {
    const { [p.id]: _removed, ...rest } = s.pos;
    const ring = s.ring === p.id ? null : s.ring;
    const link = s.link && s.link.includes(p.id) ? null : s.link;
    return { ...s, pos: rest, ring, link };
  });
  return { pl, steps };
}

export function addStep(board: Board, stepIndex: number = board.steps.length - 1): Board {
  if (board.steps.length === 0) return board;
  const si = Math.min(Math.max(stepIndex, 0), board.steps.length - 1);
  const s = JSON.parse(JSON.stringify(board.steps[si])) as Step;
  s.tag = `Step ${si + 2}`;
  s.cap = "New step";
  s.sfx = "";
  const steps = [...board.steps.slice(0, si + 1), s, ...board.steps.slice(si + 1)];
  return { pl: board.pl, steps };
}

export function deleteStep(board: Board, stepIndex: number = board.steps.length - 1): Board {
  if (board.steps.length <= 2) return board;
  const si = Math.min(Math.max(stepIndex, 0), board.steps.length - 1);
  const steps = board.steps.filter((_, idx) => idx !== si);
  return { pl: board.pl, steps };
}

export function setPosition(
  board: Board,
  stepIndex: number,
  id: string,
  x: number,
  y: number,
): Board {
  const vx = clamp(x, 0, 1);
  const vy = clamp(y, 0, 1);
  const si = Math.min(Math.max(stepIndex, 0), board.steps.length - 1);
  const steps = board.steps.map((s, idx) => {
    if (idx !== si) return s;
    if (id === "ball") {
      return { ...s, ball: [vx, vy] as [number, number] };
    }
    return { ...s, pos: { ...s.pos, [id]: [vx, vy] as [number, number] } };
  });
  return { pl: board.pl, steps };
}

export function isValid(board: unknown): board is Board {
  if (!board || typeof board !== "object") return false;
  const b = board as Record<string, unknown>;
  if (!Array.isArray(b.pl) || !Array.isArray(b.steps) || b.steps.length < 2) return false;
  for (const p of b.pl as unknown[]) {
    if (!p || typeof p !== "object") return false;
    const pp = p as Record<string, unknown>;
    if (typeof pp.id !== "string" || typeof pp.n !== "number") return false;
    if (pp.t !== 0 && pp.t !== 1) return false;
  }
  const ids = new Set((b.pl as Player[]).map((p) => p.id));
  for (const s of b.steps as unknown[]) {
    if (!s || typeof s !== "object") return false;
    const ss = s as Record<string, unknown>;
    if (typeof ss.tag !== "string" || typeof ss.cap !== "string" || typeof ss.sfx !== "string")
      return false;
    if (!Array.isArray(ss.ball) || ss.ball.length !== 2) return false;
    if (!ss.pos || typeof ss.pos !== "object") return false;
    const pos = ss.pos as Record<string, unknown>;
    for (const id of ids) {
      if (!Array.isArray(pos[id]) || pos[id].length !== 2) return false;
    }
    if (ss.ring !== null && typeof ss.ring !== "string") return false;
    if (ss.link !== null && (!Array.isArray(ss.link) || ss.link.length !== 2)) return false;
    if (ss.zone !== null && (!Array.isArray(ss.zone) || ss.zone.length !== 5)) return false;
  }
  return true;
}
